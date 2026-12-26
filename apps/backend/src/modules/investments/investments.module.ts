import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';

@ApiTags('Service 7: Investments')
@Controller('investments')
@UseGuards(JwtAuthGuard, MembershipGuard)
@ApiBearerAuth()
export class InvestmentsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('portfolio')
  portfolio(@CurrentUser() auth: AuthUser) {
    return this.prisma.investmentPortfolio.findMany({ where: { userId: auth.sub }, orderBy: { createdAt: 'desc' } });
  }

  @Post('invest')
  async invest(
    @CurrentUser() auth: AuthUser,
    @Body() body: { productName: string; productType: string; partnerEntity: string; amount: number },
  ) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Investments');
    return this.prisma.investmentPortfolio.create({
      data: {
        userId: auth.sub,
        productName: body.productName,
        productType: body.productType,
        partnerEntity: body.partnerEntity,
        investedAmount: new Prisma.Decimal(body.amount),
        currentValue: new Prisma.Decimal(body.amount),
      },
    });
  }
}

@Module({ controllers: [InvestmentsController] })
export class InvestmentsModule {}
