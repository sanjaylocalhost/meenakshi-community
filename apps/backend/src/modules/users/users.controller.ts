import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Users & KYC')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated member profile, addresses, KYC docs & membership' })
  async getMe(@CurrentUser() auth: AuthUser) {
    return this.prisma.user.findUnique({
      where: { id: auth.sub },
      include: {
        profile: true,
        addresses: true,
        documents: true,
        authProviders: { select: { provider: true, email: true, linkedAt: true } },
        communityMemberships: { include: { community: true } },
        memberships: { include: { plan: true, card: true }, orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
  }

  @Patch('me/profile')
  @ApiOperation({ summary: 'Update profile, occupation, locality, preferences, or directory visibility' })
  async updateProfile(
    @CurrentUser() auth: AuthUser,
    @Body()
    body: {
      fullName?: string;
      occupation?: string;
      bio?: string;
      isDirectoryOpen?: boolean;
      panMasked?: string;
      aadhaarLast4?: string;
      locality?: string;
      city?: string;
      state?: string;
      pincode?: string;
      mobile?: string;
    },
  ) {
    const { locality, city, state, pincode, mobile, ...profileFields } = body;

    return this.prisma.$transaction(async (tx) => {
      if (mobile?.trim()) {
        const existingWithMobile = await tx.user.findUnique({ where: { mobile: mobile.trim() } });
        if (!existingWithMobile || existingWithMobile.id === auth.sub) {
          await tx.user.update({ where: { id: auth.sub }, data: { mobile: mobile.trim() } });
        }
      }

      const profile = await tx.userProfile.upsert({
        where: { userId: auth.sub },
        update: profileFields,
        create: {
          userId: auth.sub,
          fullName: profileFields.fullName || 'Community Member',
          occupation: profileFields.occupation,
          bio: profileFields.bio,
          isDirectoryOpen: profileFields.isDirectoryOpen ?? true,
          panMasked: profileFields.panMasked,
          aadhaarLast4: profileFields.aadhaarLast4,
        },
      });

      if (locality?.trim() || city?.trim() || pincode?.trim()) {
        const existingPrimary = await tx.userAddress.findFirst({
          where: { userId: auth.sub, isDefault: true },
        });
        if (existingPrimary) {
          await tx.userAddress.update({
            where: { id: existingPrimary.id },
            data: {
              ...(locality?.trim() ? { line1: locality.trim() } : {}),
              ...(city?.trim() ? { city: city.trim() } : {}),
              ...(state?.trim() ? { state: state.trim() } : {}),
              ...(pincode?.trim() ? { pincode: pincode.trim() } : {}),
            },
          });
        } else {
          await tx.userAddress.create({
            data: {
              userId: auth.sub,
              label: 'PRIMARY',
              line1: locality?.trim() || 'Central',
              city: city?.trim() || 'Bengaluru',
              state: state?.trim() || 'Karnataka',
              pincode: pincode?.trim() || '560001',
              isDefault: true,
            },
          });
        }
      }

      return profile;
    });
  }

  @Post('me/addresses')
  @ApiOperation({ summary: 'Add a saved address with locality & pincode' })
  async addAddress(
    @CurrentUser() auth: AuthUser,
    @Body()
    body: {
      label?: string;
      line1: string;
      line2?: string;
      city: string;
      state?: string;
      pincode: string;
      isDefault?: boolean;
    },
  ) {
    if (body.isDefault) {
      await this.prisma.userAddress.updateMany({
        where: { userId: auth.sub },
        data: { isDefault: false },
      });
    }
    return this.prisma.userAddress.create({
      data: {
        userId: auth.sub,
        label: body.label || 'HOME',
        line1: body.line1,
        line2: body.line2,
        city: body.city,
        state: body.state || 'Karnataka',
        pincode: body.pincode,
        isDefault: Boolean(body.isDefault),
      },
    });
  }

  @Post('me/kyc')
  @ApiOperation({ summary: 'Submit or update KYC profile, address & document metadata in PostgreSQL' })
  async submitFullKyc(
    @CurrentUser() auth: AuthUser,
    @Body()
    body: {
      fullName: string;
      panNumber: string;
      aadhaarLast4: string;
      locality: string;
      city: string;
      state?: string;
      pincode: string;
    },
  ) {
    const pan = body.panNumber.trim().toUpperCase();
    const panMasked = pan.length >= 6 ? `${pan.slice(0, 5)}****${pan.slice(-1)}` : pan;

    return this.prisma.$transaction(async (tx) => {
      await tx.userProfile.upsert({
        where: { userId: auth.sub },
        update: {
          fullName: body.fullName,
          panMasked,
          aadhaarLast4: body.aadhaarLast4.slice(-4),
        },
        create: {
          userId: auth.sub,
          fullName: body.fullName,
          panMasked,
          aadhaarLast4: body.aadhaarLast4.slice(-4),
        },
      });

      await tx.userAddress.create({
        data: {
          userId: auth.sub,
          label: 'PRIMARY',
          line1: body.locality,
          city: body.city,
          state: body.state || 'Karnataka',
          pincode: body.pincode,
          isDefault: true,
        },
      });

      await tx.userDocument.create({
        data: {
          userId: auth.sub,
          docType: 'PAN',
          s3Key: `kyc/${auth.sub}/pan-${Date.now()}.json`,
          fileName: `PAN_${panMasked}.pdf`,
          mimeType: 'application/pdf',
          status: 'PENDING',
        },
      });

      const user = await tx.user.update({
        where: { id: auth.sub },
        data: { kycStatus: 'PENDING' },
        select: { id: true, kycStatus: true },
      });

      return { message: 'KYC submitted for verification', ...user, panMasked };
    });
  }

  @Post('me/documents')
  @ApiOperation({ summary: 'Submit KYC document metadata (stored encrypted in S3)' })
  async submitDocument(
    @CurrentUser() auth: AuthUser,
    @Body() body: { docType: string; s3Key: string; fileName: string; mimeType: string },
  ) {
    const doc = await this.prisma.userDocument.create({
      data: {
        userId: auth.sub,
        docType: body.docType,
        s3Key: body.s3Key,
        fileName: body.fileName,
        mimeType: body.mimeType,
        status: 'PENDING',
      },
    });
    await this.prisma.user.update({
      where: { id: auth.sub },
      data: { kycStatus: 'PENDING' },
    });
    return doc;
  }

  @Post('me/dpdp-consent')
  @ApiOperation({ summary: 'Record Digital Personal Data Protection (DPDP) consent' })
  async recordConsent(@CurrentUser() auth: AuthUser, @Body() body: { consent: boolean }) {
    return this.prisma.user.update({
      where: { id: auth.sub },
      data: { dpdpConsentGiven: body.consent, dpdpConsentAt: new Date() },
      select: { id: true, dpdpConsentGiven: true, dpdpConsentAt: true },
    });
  }

  @Patch(':userId/kyc-review')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN')
  @ApiOperation({ summary: 'Admin: Approve or reject member KYC' })
  async reviewKyc(
    @CurrentUser() admin: AuthUser,
    @Param('userId') userId: string,
    @Body() body: { status: 'VERIFIED' | 'REJECTED'; reason?: string },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { kycStatus: body.status },
      });
      await tx.userDocument.updateMany({
        where: { userId, status: 'PENDING' },
        data: {
          status: body.status,
          rejectionReason: body.reason,
          verifiedBy: admin.sub,
          verifiedAt: new Date(),
        },
      });
      await tx.auditLog.create({
        data: {
          adminUserId: admin.sub,
          actorType: 'ADMIN',
          actorId: admin.sub,
          action: `KYC_${body.status}`,
          entityType: 'User',
          entityId: userId,
          afterState: { status: body.status, reason: body.reason },
        },
      });
      return updatedUser;
    });
  }
}
