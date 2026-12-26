import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Service 5: Pigmy Daily Savings')
@Controller('pigmy')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PigmyController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('my-passbook')
  @UseGuards(MembershipGuard)
  myPassbook(@CurrentUser() auth: AuthUser) {
    return this.prisma.pigmyAccount.findMany({
      where: { userId: auth.sub },
      include: { collections: { orderBy: { collectedAt: 'desc' }, take: 30 } },
    });
  }

  @Post('accounts/open')
  @UseGuards(MembershipGuard)
  async openAccount(
    @CurrentUser() auth: AuthUser,
    @Body() body: { dailyTarget: number; agentId?: string; agentName?: string },
  ) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Pigmy Savings');
    return this.prisma.pigmyAccount.create({
      data: {
        accountNo: `PIG-${Date.now()}`,
        userId: auth.sub,
        agentId: body.agentId || 'AGT-001',
        agentName: body.agentName || 'Ramesh Field Agent',
        dailyTarget: new Prisma.Decimal(body.dailyTarget),
      },
    });
  }

  @Post('agent/:accountId/collect')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'AGENT', 'OPERATIONS_ADMIN')
  @ApiOperation({ summary: 'Field Agent: Record daily pigmy collection & credit passbook' })
  async recordCollection(
    @CurrentUser() agent: AuthUser,
    @Param('accountId') accountId: string,
    @Body() body: { amount: number },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const col = await tx.pigmyCollection.create({
        data: {
          pigmyAccountId: accountId,
          amount: new Prisma.Decimal(body.amount),
          collectedBy: agent.sub,
          receiptNo: `PIG-RCP-${Date.now()}`,
        },
      });
      const account = await tx.pigmyAccount.update({
        where: { id: accountId },
        data: { balance: { increment: new Prisma.Decimal(body.amount) } },
      });
      return { collection: col, updatedBalance: account.balance };
    });
  }

  @Get('admin/accounts')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'AGENT', 'OPERATIONS_ADMIN', 'FINANCE_ADMIN')
  adminList() {
    return this.prisma.pigmyAccount.findMany({
      include: {
        user: { select: { mobile: true, profile: { select: { fullName: true } } } },
        collections: { orderBy: { collectedAt: 'desc' }, take: 5 },
      },
    });
  }
}

@Module({ controllers: [PigmyController] })
export class PigmyModule {}
