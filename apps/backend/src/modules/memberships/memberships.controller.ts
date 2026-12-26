import { BadRequestException, Controller, Get, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { generateMembershipNumber } from '../../common/utils/crypto.util';

@ApiTags('Memberships & Digital Cards')
@Controller('memberships')
export class MembershipsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('plans')
  @ApiOperation({ summary: 'Get active ₹2,150 membership plan with legal terms & refund policy' })
  async getPlans() {
    return this.prisma.membershipPlan.findMany({ where: { isActive: true } });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user active/pending membership and QR Digital Membership Card' })
  async myMembership(@CurrentUser() auth: AuthUser) {
    const membership = await this.prisma.membership.findFirst({
      where: { userId: auth.sub },
      include: {
        plan: true,
        card: true,
        payments: { include: { paymentOrder: { include: { invoice: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return {
      membership,
      disclaimer:
        'Community membership grants platform access only. Regulated financial products require separate KYC & partner eligibility.',
    };
  }

  @Get('card/verify/:cardNumber')
  @ApiOperation({ summary: 'Verify a scanned QR Digital Membership Card' })
  async verifyCard(@Param('cardNumber') cardNumber: string) {
    const card = await this.prisma.membershipCard.findUnique({
      where: { cardNumber },
      include: {
        membership: { select: { membershipNumber: true, status: true, expiresAt: true } },
        user: { select: { profile: { select: { fullName: true } }, kycStatus: true } },
      },
    });
    if (!card || card.isRevoked) {
      throw new NotFoundException('Membership card invalid or revoked');
    }
    return {
      valid: card.membership.status === 'ACTIVE' && card.validUntil > new Date(),
      cardNumber: card.cardNumber,
      membershipNumber: card.membership.membershipNumber,
      holderName: card.user.profile?.fullName,
      kycStatus: card.user.kycStatus,
      validUntil: card.validUntil,
    };
  }

  @Post('renew')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Initiate membership renewal order metadata' })
  async requestRenewal(@CurrentUser() auth: AuthUser) {
    const plan = await this.prisma.membershipPlan.findFirst({ where: { isActive: true } });
    if (!plan) throw new BadRequestException('No active membership plan configured');
    return {
      userId: auth.sub,
      planId: plan.id,
      feeAmount: plan.feeAmount,
      currency: plan.currency,
      nextAction: 'Create payment order via POST /api/v1/payments/orders with purpose=MEMBERSHIP_RENEWAL',
    };
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: List all memberships and digital cards' })
  async adminList() {
    return this.prisma.membership.findMany({
      include: {
        user: { select: { mobile: true, email: true, kycStatus: true, profile: { select: { fullName: true } } } },
        plan: true,
        card: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Post('admin/:membershipId/activate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'FINANCE_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin manual override activation after offline/reconciled payment verification' })
  async manualActivate(@CurrentUser() admin: AuthUser, @Param('membershipId') membershipId: string) {
    return this.prisma.$transaction(async (tx) => {
      const m = await tx.membership.findUniqueOrThrow({
        where: { id: membershipId },
        include: { plan: true },
      });
      const validUntil = new Date(Date.now() + m.plan.durationDays * 86400_000);
      const updated = await tx.membership.update({
        where: { id: membershipId },
        data: { status: 'ACTIVE', activatedAt: new Date(), expiresAt: validUntil },
      });
      const card = await tx.membershipCard.upsert({
        where: { membershipId: m.id },
        update: { validUntil, isRevoked: false },
        create: {
          membershipId: m.id,
          userId: m.userId,
          cardNumber: `UC-${m.membershipNumber.replace('MEM-', '') || generateMembershipNumber()}`,
          qrPayload: JSON.stringify({ membershipNumber: m.membershipNumber, userId: m.userId }),
          validUntil,
        },
      });
      await tx.auditLog.create({
        data: {
          adminUserId: admin.sub,
          actorType: 'ADMIN',
          actorId: admin.sub,
          action: 'MEMBERSHIP_MANUAL_ACTIVATE',
          entityType: 'Membership',
          entityId: membershipId,
        },
      });
      return { membership: updated, card };
    });
  }
}
