import { Body, Controller, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Service 4: Loans')
@Controller('loans')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LoansController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('my')
  @UseGuards(MembershipGuard)
  myLoans(@CurrentUser() auth: AuthUser) {
    return this.prisma.loanApplication.findMany({
      where: { userId: auth.sub },
      include: { emis: { orderBy: { installmentNo: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('apply')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Submit loan application via authorized NBFC partner (KYC required)' })
  async apply(
    @CurrentUser() auth: AuthUser,
    @Body() body: { loanType: string; requestedAmount: number; tenureMonths: number; partnerLender?: string },
  ) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Loans');
    const rate = 12.5;
    const monthlyRate = rate / 12 / 100;
    const emi =
      (body.requestedAmount * monthlyRate * Math.pow(1 + monthlyRate, body.tenureMonths)) /
      (Math.pow(1 + monthlyRate, body.tenureMonths) - 1);

    return this.prisma.loanApplication.create({
      data: {
        loanNo: `LN-${Date.now()}`,
        userId: auth.sub,
        loanType: body.loanType,
        partnerLender: body.partnerLender || 'Partner RBI-Registered NBFC',
        requestedAmount: new Prisma.Decimal(body.requestedAmount),
        interestRatePa: new Prisma.Decimal(rate),
        tenureMonths: body.tenureMonths,
        monthlyEmi: new Prisma.Decimal(Number(emi.toFixed(2))),
        status: 'ELIGIBILITY_CHECK',
      },
    });
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'SERVICE_MANAGER', 'FINANCE_ADMIN', 'AUDITOR')
  adminAll() {
    return this.prisma.loanApplication.findMany({
      include: { user: { select: { mobile: true, kycStatus: true, profile: { select: { fullName: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Patch('admin/:id/decision')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'SERVICE_MANAGER', 'FINANCE_ADMIN')
  async decision(
    @Param('id') id: string,
    @Body() body: { status: 'APPROVED' | 'DISBURSED' | 'REJECTED'; approvedAmount?: number },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const loan = await tx.loanApplication.update({
        where: { id },
        data: {
          status: body.status,
          approvedAmount: body.approvedAmount ? new Prisma.Decimal(body.approvedAmount) : undefined,
          disbursedAt: body.status === 'DISBURSED' ? new Date() : undefined,
        },
      });
      if (body.status === 'DISBURSED') {
        const existingEmis = await tx.loanEmi.count({ where: { loanApplicationId: id } });
        if (existingEmis === 0) {
          const emiRows = Array.from({ length: loan.tenureMonths }, (_, idx) => {
            const dueDate = new Date();
            dueDate.setMonth(dueDate.getMonth() + idx + 1);
            return {
              loanApplicationId: id,
              installmentNo: idx + 1,
              dueDate,
              amount: loan.monthlyEmi || new Prisma.Decimal(0),
            };
          });
          await tx.loanEmi.createMany({ data: emiRows });
        }
      }
      return loan;
    });
  }
}

@Module({ controllers: [LoansController] })
export class LoansModule {}
