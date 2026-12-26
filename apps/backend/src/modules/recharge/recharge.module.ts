import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RechargeProviderService } from '../../integrations/messaging-and-bbps.service';

@ApiTags('Service 8: Recharge & Utility Bills')
@Controller('recharge')
@UseGuards(JwtAuthGuard, MembershipGuard)
@ApiBearerAuth()
export class RechargeController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bbps: RechargeProviderService,
  ) {}

  @Get('history')
  history(@CurrentUser() auth: AuthUser) {
    return this.prisma.rechargeTransaction.findMany({
      where: { userId: auth.sub },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('pay')
  async pay(
    @CurrentUser() auth: AuthUser,
    @Body() body: { serviceType: string; operator: string; consumerNo: string; amount: number },
  ) {
    const res = await this.bbps.processBillOrRecharge(body);
    return this.prisma.rechargeTransaction.create({
      data: {
        userId: auth.sub,
        txnRef: res.txnRef,
        serviceType: body.serviceType,
        operator: body.operator,
        consumerNo: body.consumerNo,
        amount: new Prisma.Decimal(body.amount),
        status: res.status,
      },
    });
  }
}

@Module({ controllers: [RechargeController], providers: [RechargeProviderService] })
export class RechargeModule {}
