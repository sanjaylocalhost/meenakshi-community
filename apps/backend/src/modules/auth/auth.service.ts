import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { sha256 } from '../../common/utils/crypto.util';
import {
  EmailIntegrationService,
  SmsIntegrationService,
} from '../../integrations/messaging-and-bbps.service';
import {
  AdminLoginDto,
  CompleteBasicRegistrationDto,
  GoogleAuthDto,
  RequestEmailOtpDto,
  RequestOtpDto,
  VerifyEmailOtpDto,
  VerifyOtpDto,
} from './auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly smsService: SmsIntegrationService,
    private readonly emailService: EmailIntegrationService,
  ) {
    this.googleClient = new OAuth2Client(this.configService.get<string>('google.clientId'));
  }

  private buildReferralCode(seedName: string): string {
    const clean = (seedName || 'MEMBER').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'MEM';
    return `UC-${clean}-${crypto.randomInt(100, 999)}`;
  }

  async requestOtp(dto: RequestOtpDto) {
    const maxAttempts = this.configService.get<number>('otp.maxAttemptsPerHour') ?? 5;
    const expiryMinutes = this.configService.get<number>('otp.expiryMinutes') ?? 5;
    const oneHourAgo = new Date(Date.now() - 3600_000);

    const recentCount = await this.prisma.otpVerification.count({
      where: { mobile: dto.mobile, createdAt: { gte: oneHourAgo } },
    });
    if (recentCount >= maxAttempts) {
      throw new HttpException('OTP rate limit exceeded. Try again after an hour.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + expiryMinutes * 60_000);

    await this.prisma.otpVerification.create({
      data: {
        mobile: dto.mobile,
        otpHash: sha256(code),
        purpose: dto.purpose || 'LOGIN',
        expiresAt,
      },
    });

    await this.smsService.send({
      to: dto.mobile,
      body: `Your Meenakshi Community verification OTP is ${code}. Valid for ${expiryMinutes} minutes.`,
    });

    return {
      message: 'OTP sent successfully',
      expiresInSeconds: expiryMinutes * 60,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: code } : {}),
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const record = await this.prisma.otpVerification.findFirst({
      where: { mobile: dto.mobile, verifiedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new UnauthorizedException('OTP expired or not found');
    }
    if (record.attempts >= 5) {
      throw new UnauthorizedException('Too many invalid OTP attempts');
    }
    if (record.otpHash !== sha256(dto.otp)) {
      await this.prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid OTP code');
    }

    await this.prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });

    let user = await this.prisma.user.findUnique({
      where: { mobile: dto.mobile },
      include: {
        profile: true,
        memberships: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });

    const isNewUser = !user;
    if (!user) {
      const refCode = this.buildReferralCode(dto.fullName || dto.mobile.slice(-4));
      user = await this.prisma.$transaction(async (tx) => {
        let referrerId: string | undefined;
        if (dto.referralCode) {
          const referrer = await tx.user.findUnique({ where: { referralCode: dto.referralCode.trim() } });
          if (referrer) referrerId = referrer.id;
        }

        const created = await tx.user.create({
          data: {
            mobile: dto.mobile,
            isMobileVerified: true,
            referralCode: refCode,
            referredByUserId: referrerId,
            bonusPoints: referrerId ? 350 : 200,
            status: 'ACTIVE',
            lastLoginAt: new Date(),
            profile: dto.fullName ? { create: { fullName: dto.fullName } } : undefined,
          },
          include: {
            profile: true,
            memberships: { orderBy: { createdAt: 'desc' }, take: 1 },
          },
        });

        await tx.loyaltyTransaction.create({
          data: {
            userId: created.id,
            type: 'EARN',
            source: 'WELCOME_BONUS',
            points: 200,
            description: 'Welcome registration bonus points',
          },
        });

        if (referrerId) {
          await tx.user.update({ where: { id: referrerId }, data: { bonusPoints: { increment: 250 } } });
          await tx.loyaltyTransaction.createMany({
            data: [
              {
                userId: created.id,
                type: 'EARN',
                source: 'REFERRAL_BONUS',
                points: 150,
                description: `Referral sign-up bonus (${dto.referralCode})`,
              },
              {
                userId: referrerId,
                type: 'EARN',
                source: 'REFERRAL_BONUS',
                points: 250,
                description: `Referred new member ${dto.fullName || dto.mobile}`,
              },
            ],
          });
        }

        return created;
      });
    } else {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { isMobileVerified: true, status: 'ACTIVE', lastLoginAt: new Date() },
      });
    }

    const tokens = await this.issueTokens({
      sub: user.id,
      actorType: 'USER',
      mobile: user.mobile || undefined,
      email: user.email || undefined,
    });

    return {
      isNewUser,
      needsProfileCompletion: !user.profile,
      hasActiveMembership: user.memberships[0]?.status === 'ACTIVE',
      user: {
        id: user.id,
        mobile: user.mobile,
        email: user.email,
        referralCode: user.referralCode,
        bonusPoints: user.bonusPoints,
        kycStatus: user.kycStatus,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async completeBasicRegistration(userId: string, dto: CompleteBasicRegistrationDto) {
    const emailConflict = await this.prisma.user.findFirst({
      where: { email: dto.email, id: { not: userId } },
    });
    if (emailConflict) {
      throw new ConflictException('Email is already registered to another member');
    }

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: { email: dto.email },
      });

      const profile = await tx.userProfile.upsert({
        where: { userId },
        update: {
          fullName: dto.fullName,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
          occupation: dto.occupation,
        },
        create: {
          userId,
          fullName: dto.fullName,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
          occupation: dto.occupation,
        },
      });

      if (dto.address) {
        await tx.userAddress.create({
          data: {
            userId,
            label: 'PRIMARY',
            line1: dto.address.line1,
            city: dto.address.city,
            state: dto.address.state,
            pincode: dto.address.pincode,
            isDefault: true,
          },
        });
      }

      return { user, profile };
    });
  }

  async verifyGoogleToken(dto: GoogleAuthDto): Promise<{ sub: string; email: string; name?: string }> {
    const clientId = this.configService.get<string>('google.clientId');
    const hasConfiguredGoogle = Boolean(clientId && !clientId.startsWith('your-'));

    if (hasConfiguredGoogle && dto.idToken) {
      const ticket = await this.googleClient.verifyIdToken({ idToken: dto.idToken, audience: clientId });
      const payload = ticket.getPayload();
      if (!payload || !payload.sub || !payload.email) {
        throw new UnauthorizedException('Invalid Google ID token');
      }
      return { sub: payload.sub, email: payload.email, name: payload.name };
    }

    // In local/sandbox mode when a native Expo Go client posts Google email/name directly without idToken
    if (process.env.NODE_ENV !== 'production' && dto.email && !dto.idToken) {
      return {
        sub: `google_dev_${sha256(dto.email.toLowerCase()).slice(0, 16)}`,
        email: dto.email.toLowerCase(),
        name: dto.fullName || dto.email.split('@')[0],
      };
    }

    throw new BadRequestException('Google OAuth idToken or GOOGLE_CLIENT_ID configuration is required');
  }

  /**
   * Unified Google Sign-In & Registration for Mobile App:
   * Logs in existing Google/email user or registers a new member in PostgreSQL with welcome/referral bonus points.
   */
  async googleSignInOrRegister(
    dto: GoogleAuthDto,
    trustedProfile?: { sub: string; email: string; name?: string },
  ) {
    const googleUser = trustedProfile || (await this.verifyGoogleToken(dto));

    const existingProvider = await this.prisma.userAuthProvider.findUnique({
      where: { provider_providerUserId: { provider: 'GOOGLE', providerUserId: googleUser.sub } },
      include: { user: { include: { profile: true, memberships: { orderBy: { createdAt: 'desc' }, take: 1 } } } },
    });

    if (existingProvider) {
      await this.prisma.user.update({ where: { id: existingProvider.userId }, data: { lastLoginAt: new Date() } });
      const tokens = await this.issueTokens({
        sub: existingProvider.user.id,
        actorType: 'USER',
        mobile: existingProvider.user.mobile || undefined,
        email: existingProvider.user.email || undefined,
      });
      return { isNewUser: false, user: existingProvider.user, ...tokens };
    }

    let user = await this.prisma.user.findUnique({
      where: { email: googleUser.email },
      include: { profile: true, memberships: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      const refCode = this.buildReferralCode(googleUser.name || googleUser.email);
      user = await this.prisma.$transaction(async (tx) => {
        let referrerId: string | undefined;
        if (dto.referralCode) {
          const referrer = await tx.user.findUnique({ where: { referralCode: dto.referralCode.trim() } });
          if (referrer) referrerId = referrer.id;
        }

        const created = await tx.user.create({
          data: {
            email: googleUser.email,
            isEmailVerified: true,
            mobile: dto.mobile || null,
            referralCode: refCode,
            referredByUserId: referrerId,
            bonusPoints: referrerId ? 350 : 200,
            status: 'ACTIVE',
            lastLoginAt: new Date(),
            profile: { create: { fullName: googleUser.name || 'Community Member' } },
            authProviders: {
              create: {
                provider: 'GOOGLE',
                providerUserId: googleUser.sub,
                email: googleUser.email,
              },
            },
          },
          include: { profile: true, memberships: { orderBy: { createdAt: 'desc' }, take: 1 } },
        });

        await tx.loyaltyTransaction.create({
          data: {
            userId: created.id,
            type: 'EARN',
            source: 'WELCOME_BONUS',
            points: 200,
            description: 'Google registration welcome bonus points',
          },
        });

        if (referrerId) {
          await tx.user.update({ where: { id: referrerId }, data: { bonusPoints: { increment: 250 } } });
          await tx.loyaltyTransaction.createMany({
            data: [
              { userId: created.id, type: 'EARN', source: 'REFERRAL_BONUS', points: 150, description: `Referral bonus (${dto.referralCode})` },
              { userId: referrerId, type: 'EARN', source: 'REFERRAL_BONUS', points: 250, description: `Referred ${googleUser.name || googleUser.email}` },
            ],
          });
        }
        return created;
      });
    } else {
      await this.prisma.userAuthProvider.upsert({
        where: { provider_providerUserId: { provider: 'GOOGLE', providerUserId: googleUser.sub } },
        update: { email: googleUser.email },
        create: { userId: user.id, provider: 'GOOGLE', providerUserId: googleUser.sub, email: googleUser.email },
      });
    }

    const tokens = await this.issueTokens({
      sub: user.id,
      actorType: 'USER',
      mobile: user.mobile || undefined,
      email: user.email || undefined,
    });
    return { isNewUser, user, ...tokens };
  }

  async linkGoogleAccount(userId: string, dto: GoogleAuthDto) {
    const googleUser = await this.verifyGoogleToken(dto);
    const existingLink = await this.prisma.userAuthProvider.findUnique({
      where: { provider_providerUserId: { provider: 'GOOGLE', providerUserId: googleUser.sub } },
    });
    if (existingLink && existingLink.userId !== userId) {
      throw new ConflictException('This Google account is already linked to another member');
    }

    await this.prisma.$transaction([
      this.prisma.userAuthProvider.upsert({
        where: { provider_providerUserId: { provider: 'GOOGLE', providerUserId: googleUser.sub } },
        update: { email: googleUser.email },
        create: {
          userId,
          provider: 'GOOGLE',
          providerUserId: googleUser.sub,
          email: googleUser.email,
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { email: googleUser.email, isEmailVerified: true },
      }),
    ]);

    return { linked: true, email: googleUser.email };
  }

  async loginWithGoogle(dto: GoogleAuthDto) {
    return this.googleSignInOrRegister(dto);
  }

  getGoogleAuthUrl(
    target: 'admin' | 'mobile' = 'admin',
    redirect?: string,
    referralCode?: string,
    mobile?: string,
    popup?: boolean,
  ): string {
    const clientId = this.configService.get<string>('google.clientId');
    const clientSecret = this.configService.get<string>('google.clientSecret');
    const redirectUri = this.configService.get<string>('google.redirectUri');
    const oauth2 = new OAuth2Client(clientId, clientSecret, redirectUri);

    const state = Buffer.from(
      JSON.stringify({ target, redirect, referralCode, mobile, popup: Boolean(popup) }),
    ).toString('base64url');
    return oauth2.generateAuthUrl({
      scope: ['openid', 'email', 'profile'],
      prompt: 'select_account',
      state,
    });
  }

  async handleGoogleOAuthCallback(code: string, stateRaw?: string) {
    const clientId = this.configService.get<string>('google.clientId');
    const clientSecret = this.configService.get<string>('google.clientSecret');
    const redirectUri = this.configService.get<string>('google.redirectUri');
    const oauth2 = new OAuth2Client(clientId, clientSecret, redirectUri);

    const { tokens: googleTokens } = await oauth2.getToken(code);

    let payload: { sub?: string; email?: string; name?: string } | undefined;
    if (googleTokens.access_token) {
      const uiRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${googleTokens.access_token}` },
      });
      if (uiRes.ok) {
        payload = (await uiRes.json()) as { sub?: string; email?: string; name?: string };
      }
    }

    if ((!payload?.email || !payload?.sub) && googleTokens.id_token) {
      const parts = googleTokens.id_token.split('.');
      if (parts.length === 3) {
        payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
      }
    }

    if (!payload?.email || !payload?.sub) {
      throw new UnauthorizedException('Google did not return user email/profile');
    }

    let target: 'admin' | 'mobile' = 'admin';
    let customRedirect: string | undefined;
    let referralCode: string | undefined;
    let mobile: string | undefined;
    if (stateRaw) {
      try {
        const parsed = JSON.parse(Buffer.from(stateRaw, 'base64url').toString('utf8'));
        if (parsed.target === 'mobile' || parsed.target === 'admin') target = parsed.target;
        if (typeof parsed.redirect === 'string') customRedirect = parsed.redirect;
        if (typeof parsed.referralCode === 'string' && parsed.referralCode.trim()) referralCode = parsed.referralCode.trim();
        if (typeof parsed.mobile === 'string' && parsed.mobile.trim()) mobile = parsed.mobile.trim();
      } catch {
        // ignore malformed state
      }
    }

    if (target === 'admin') {
      throw new UnauthorizedException(
        'Google OAuth is only enabled for Mobile App users. Admin CRM uses Email & Password login.',
      );
    }

    // Mobile user login/registration via Google OAuth (persists user + referral bonus in PostgreSQL)
    const authResult = await this.googleSignInOrRegister(
      {
        email: payload.email,
        fullName: payload.name,
        mobile,
        referralCode,
      },
      { sub: payload.sub, email: payload.email, name: payload.name },
    );
    const activeMem = authResult.user.memberships?.[0];
    const mobileUrl = customRedirect || this.configService.get<string>('mobileWebUrl') || 'http://localhost:8082';
    const params = new URLSearchParams({
      google_token: authResult.accessToken,
      google_email: authResult.user.email || payload.email,
      google_name: payload.name || authResult.user.profile?.fullName || 'Community Member',
      google_mobile: authResult.user.mobile || mobile || '',
      referral_code: authResult.user.referralCode || 'UC-MEMBER',
      bonus_points: String(authResult.user.bonusPoints ?? 200),
      kyc_status: authResult.user.kycStatus || 'NOT_SUBMITTED',
      membership_no: activeMem?.status === 'ACTIVE' ? activeMem.membershipNumber : 'NOT_ACTIVE',
    });
    return `${mobileUrl}?${params.toString()}`;
  }

  async requestEmailOtp(dto: RequestEmailOtpDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      throw new UnauthorizedException('Email not registered yet. Please register with Google first.');
    }

    const expiryMinutes = this.configService.get<number>('otp.expiryMinutes') ?? 5;
    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = new Date(Date.now() + expiryMinutes * 60_000);

    await this.prisma.otpVerification.create({
      data: {
        userId: user.id,
        mobile: normalizedEmail,
        otpHash: sha256(code),
        purpose: 'EMAIL_LOGIN',
        expiresAt,
      },
    });

    await this.emailService.send({
      to: normalizedEmail,
      subject: 'Your Meenakshi Community Login Code',
      body: `Your login verification code is ${code}. Valid for ${expiryMinutes} minutes.`,
    });

    return {
      message: 'Login code sent to your email',
      expiresInSeconds: expiryMinutes * 60,
      ...(process.env.NODE_ENV !== 'production' ? { devOtp: code } : {}),
    };
  }

  async verifyEmailOtp(dto: VerifyEmailOtpDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const record = await this.prisma.otpVerification.findFirst({
      where: { mobile: normalizedEmail, purpose: 'EMAIL_LOGIN', verifiedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record || record.expiresAt < new Date()) {
      throw new UnauthorizedException('Login code expired or not found');
    }
    if (record.attempts >= 5) {
      throw new UnauthorizedException('Too many invalid attempts');
    }
    if (record.otpHash !== sha256(dto.otp)) {
      await this.prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid login code');
    }

    await this.prisma.otpVerification.update({
      where: { id: record.id },
      data: { verifiedAt: new Date() },
    });

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { email: normalizedEmail },
      include: {
        profile: true,
        memberships: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.issueTokens({
      sub: user.id,
      actorType: 'USER',
      mobile: user.mobile || undefined,
      email: user.email || undefined,
    });

    return {
      hasActiveMembership: user.memberships[0]?.status === 'ACTIVE',
      user: {
        id: user.id,
        mobile: user.mobile,
        email: user.email,
        referralCode: user.referralCode,
        bonusPoints: user.bonusPoints,
        kycStatus: user.kycStatus,
        profile: user.profile,
        memberships: user.memberships,
      },
      ...tokens,
    };
  }

  async adminLogin(dto: AdminLoginDto) {
    const admin = await this.prisma.adminUser.findUnique({
      where: { email: dto.email },
      include: { role: { include: { rolePermissions: { include: { permission: true } } } } },
    });

    if (!admin || !admin.isActive) {
      throw new UnauthorizedException('Invalid admin credentials');
    }
    const valid = await bcrypt.compare(dto.password, admin.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    await this.prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.issueTokens({
      sub: admin.id,
      actorType: 'ADMIN',
      email: admin.email,
      roleCode: admin.role.code,
    });

    return {
      admin: {
        id: admin.id,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role.code,
        roleName: admin.role.name,
        permissions: admin.role.rolePermissions.map((rp) => rp.permission.code),
      },
      ...tokens,
    };
  }

  private async issueTokens(payload: {
    sub: string;
    actorType: 'USER' | 'ADMIN';
    mobile?: string;
    email?: string;
    roleCode?: string;
  }) {
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('jwt.accessSecret'),
      expiresIn: (this.configService.get<string>('jwt.accessExpiresIn') || '15m') as never,
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('jwt.refreshSecret'),
      expiresIn: (this.configService.get<string>('jwt.refreshExpiresIn') || '30d') as never,
    });
    return { accessToken, refreshToken };
  }
}
