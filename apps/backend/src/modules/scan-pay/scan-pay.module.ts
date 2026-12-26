import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

@ApiTags('Scan & Pay (UPI / QR + Loyalty Discount)')
@Controller('scan-pay')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ScanPayController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('history')
  @ApiOperation({ summary: 'Get Scan & Pay transactions saved in PostgreSQL' })
  history(@CurrentUser() auth: AuthUser) {
    return this.prisma.scanPayTransaction.findMany({
      where: { userId: auth.sub },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  @Post('pay')
  @ApiOperation({ summary: 'Process Scan & Pay QR/UPI transaction with optional loyalty points discount' })
  async pay(
    @CurrentUser() auth: AuthUser,
    @Body() body: { payeeName: string; payeeUpiOrCard: string; amount: number; useBonusPoints?: boolean },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUniqueOrThrow({ where: { id: auth.sub } });
      const maxRedeemable = body.useBonusPoints ? Math.min(user.bonusPoints, Math.floor(body.amount * 0.1)) : 0;
      const netPaid = Math.max(1, body.amount - maxRedeemable);
      const pointsEarned = Math.max(5, Math.floor(netPaid * 0.02));

      const txn = await tx.scanPayTransaction.create({
        data: {
          txnRef: `SNP-${Date.now()}`,
          userId: auth.sub,
          payeeName: body.payeeName,
          payeeUpiOrCard: body.payeeUpiOrCard,
          amount: new Prisma.Decimal(body.amount),
          pointsUsed: maxRedeemable,
          pointsEarned,
          netPaid: new Prisma.Decimal(netPaid),
          status: 'SUCCESS',
        },
      });

      const netPointDelta = pointsEarned - maxRedeemable;
      const updatedUser = await tx.user.update({
        where: { id: auth.sub },
        data: { bonusPoints: { increment: netPointDelta } },
        select: { bonusPoints: true },
      });

      if (maxRedeemable > 0) {
        await tx.loyaltyTransaction.create({
          data: {
            userId: auth.sub,
            type: 'REDEEM',
            source: 'REDEEM_DISCOUNT',
            points: maxRedeemable,
            description: `Discount on Scan & Pay to ${body.payeeName}`,
            referenceId: txn.id,
          },
        });
      }

      await tx.loyaltyTransaction.create({
        data: {
          userId: auth.sub,
          type: 'EARN',
          source: 'SCAN_PAY_CASHBACK',
          points: pointsEarned,
          description: `Cashback points from Scan & Pay (${txn.txnRef})`,
          referenceId: txn.id,
        },
      });

      return { transaction: txn, totalBonusPoints: updatedUser.bonusPoints };
    });
  }
}

@Module({ controllers: [ScanPayController] })
export class ScanPayModule {}
