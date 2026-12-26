import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

@ApiTags('Loyalty Rewards & Referral Bonus Points')
@Controller('loyalty')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LoyaltyController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get member bonus points balance, referral code & loyalty history' })
  async myLoyalty(@CurrentUser() auth: AuthUser) {
    const [user, transactions] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: auth.sub },
        select: { bonusPoints: true, referralCode: true },
      }),
      this.prisma.loyaltyTransaction.findMany({
        where: { userId: auth.sub },
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
    ]);
    return {
      bonusPoints: user?.bonusPoints ?? 0,
      referralCode: user?.referralCode ?? 'UC-MEMBER',
      transactions,
    };
  }

  @Post('apply-referral')
  @ApiOperation({ summary: 'Apply a friend referral code to earn bonus points' })
  async applyReferral(@CurrentUser() auth: AuthUser, @Body() body: { referralCode: string }) {
    const code = body.referralCode.trim().toUpperCase();
    return this.prisma.$transaction(async (tx) => {
      const me = await tx.user.findUniqueOrThrow({ where: { id: auth.sub } });
      if (me.referredByUserId) {
        return { applied: false, message: 'Referral code already applied on this account', bonusPoints: me.bonusPoints };
      }
      const referrer = await tx.user.findUnique({ where: { referralCode: code } });
      if (!referrer || referrer.id === auth.sub) {
        return { applied: false, message: 'Invalid referral code', bonusPoints: me.bonusPoints };
      }

      await tx.user.update({
        where: { id: auth.sub },
        data: { referredByUserId: referrer.id, bonusPoints: { increment: 150 } },
      });
      await tx.user.update({
        where: { id: referrer.id },
        data: { bonusPoints: { increment: 250 } },
      });
      await tx.loyaltyTransaction.createMany({
        data: [
          {
            userId: auth.sub,
            type: 'EARN',
            source: 'REFERRAL_BONUS',
            points: 150,
            description: `Applied referral code ${code}`,
          },
          {
            userId: referrer.id,
            type: 'EARN',
            source: 'REFERRAL_BONUS',
            points: 250,
            description: 'Referral bonus from member invite',
          },
        ],
      });
      return { applied: true, pointsEarned: 150, bonusPoints: me.bonusPoints + 150 };
    });
  }
}

@Module({ controllers: [LoyaltyController] })
export class LoyaltyModule {}
