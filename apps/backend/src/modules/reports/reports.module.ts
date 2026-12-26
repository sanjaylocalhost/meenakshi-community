import { Controller, Get, Module, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Reports & Analytics')
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('summary')
  async summary() {
    const [
      totalUsers,
      activeMemberships,
      pendingKyc,
      successfulPayments,
      openTickets,
      communitiesCount,
      servicesCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.membership.count({ where: { status: 'ACTIVE' } }),
      this.prisma.user.count({ where: { kycStatus: 'PENDING' } }),
      this.prisma.paymentOrder.aggregate({
        where: { status: 'SUCCESS' },
        _sum: { amount: true },
        _count: { id: true },
      }),
      this.prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      this.prisma.community.count({ where: { status: 'ACTIVE' } }),
      this.prisma.service.count({ where: { isGloballyEnabled: true } }),
    ]);

    return {
      totalUsers,
      activeMemberships,
      pendingKyc,
      totalRevenueInr: Number(successfulPayments._sum.amount || 0),
      successfulOrdersCount: successfulPayments._count.id,
      openTickets,
      communitiesCount,
      enabledServicesCount: servicesCount,
    };
  }
}

@Module({ controllers: [ReportsController] })
export class ReportsModule {}
