import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';

@ApiTags('Service 3: Gold Chits & Gold Savings')
@Controller('gold-schemes')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GoldSchemesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  listSchemes() {
    return this.prisma.goldScheme.findMany({ where: { isActive: true } });
  }

  @Get('my-passbook')
  @UseGuards(MembershipGuard)
  myEnrollments(@CurrentUser() auth: AuthUser) {
    return this.prisma.goldEnrollment.findMany({
      where: { userId: auth.sub },
      include: { goldScheme: true },
    });
  }

  @Post(':schemeId/enroll')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Enroll in Gold Savings Scheme (requires verified KYC)' })
  async enroll(@CurrentUser() auth: AuthUser, @Param('schemeId') schemeId: string) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Gold Savings');
    const scheme = await this.prisma.goldScheme.findUniqueOrThrow({ where: { id: schemeId } });
    const maturityDate = new Date();
    maturityDate.setMonth(maturityDate.getMonth() + scheme.durationMonths);
    return this.prisma.goldEnrollment.create({
      data: { goldSchemeId: schemeId, userId: auth.sub, maturityDate },
    });
  }

  @Post('enrollments/:id/redeem')
  @UseGuards(MembershipGuard)
  redeem(@Param('id') id: string) {
    return this.prisma.goldEnrollment.update({
      where: { id },
      data: { redemptionStatus: 'REDEEMED' },
    });
  }
}

@Module({ controllers: [GoldSchemesController] })
export class GoldSchemesModule {}
