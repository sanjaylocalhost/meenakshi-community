import { Body, Controller, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TicketPriority, TicketStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Support & Complaints')
@Controller('support')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class SupportController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('tickets')
  createTicket(
    @CurrentUser() auth: AuthUser,
    @Body() body: { category: string; subject: string; description: string; priority?: TicketPriority },
  ) {
    return this.prisma.supportTicket.create({
      data: {
        ticketNo: `TKT-${Date.now().toString().slice(-6)}`,
        userId: auth.sub,
        category: body.category,
        subject: body.subject,
        description: body.description,
        priority: body.priority || 'MEDIUM',
      },
    });
  }

  @Get('tickets/my')
  myTickets(@CurrentUser() auth: AuthUser) {
    return this.prisma.supportTicket.findMany({ where: { userId: auth.sub }, orderBy: { createdAt: 'desc' } });
  }

  @Get('admin/tickets')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'CUSTOMER_SUPPORT', 'OPERATIONS_ADMIN', 'AUDITOR')
  adminTickets() {
    return this.prisma.supportTicket.findMany({
      include: { user: { select: { mobile: true, profile: { select: { fullName: true } } } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Patch('admin/tickets/:id')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'CUSTOMER_SUPPORT', 'OPERATIONS_ADMIN')
  resolveTicket(
    @CurrentUser() admin: AuthUser,
    @Param('id') id: string,
    @Body() body: { status: TicketStatus; resolution?: string },
  ) {
    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: body.status,
        resolution: body.resolution,
        assignedTo: admin.sub,
        resolvedAt: body.status === 'RESOLVED' ? new Date() : undefined,
      },
    });
  }
}

@Module({ controllers: [SupportController] })
export class SupportModule {}
