import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';

@ApiTags('Service 6: Insurance')
@Controller('insurance')
@UseGuards(JwtAuthGuard, MembershipGuard)
@ApiBearerAuth()
export class InsuranceController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('my-policies')
  myPolicies(@CurrentUser() auth: AuthUser) {
    return this.prisma.insurancePolicy.findMany({ where: { userId: auth.sub }, orderBy: { createdAt: 'desc' } });
  }

  @Post('apply')
  async apply(
    @CurrentUser() auth: AuthUser,
    @Body() body: { category: string; insurerName: string; sumInsured: number; premium: number },
  ) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Insurance');
    const renewalDate = new Date();
    renewalDate.setFullYear(renewalDate.getFullYear() + 1);
    return this.prisma.insurancePolicy.create({
      data: {
        policyNo: `INS-${Date.now()}`,
        userId: auth.sub,
        category: body.category,
        insurerName: body.insurerName,
        sumInsured: new Prisma.Decimal(body.sumInsured),
        premium: new Prisma.Decimal(body.premium),
        status: 'APPLIED',
        renewalDate,
      },
    });
  }
}

@Module({ controllers: [InsuranceController] })
export class InsuranceModule {}
