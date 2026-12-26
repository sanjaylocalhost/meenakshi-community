import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationChannel } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { NotificationQueueService } from '../../jobs/notification.queue';

@ApiTags('Notifications (SMS, WhatsApp, Email, Push, In-App)')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: NotificationQueueService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated member notification history' })
  async myNotifications(@CurrentUser() auth: AuthUser) {
    return this.prisma.notification.findMany({
      where: { userId: auth.sub },
      include: { logs: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  @Patch('me/:id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  async markRead(@CurrentUser() auth: AuthUser, @Param('id') id: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId: auth.sub },
      data: { isRead: true },
    });
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Get member notification channel preferences' })
  async getPreferences(@CurrentUser() auth: AuthUser) {
    return this.prisma.notificationPreference.upsert({
      where: { userId: auth.sub },
      update: {},
      create: { userId: auth.sub },
    });
  }

  @Patch('preferences')
  @ApiOperation({ summary: 'Update SMS/WhatsApp/Email/Push preferences' })
  async updatePreferences(
    @CurrentUser() auth: AuthUser,
    @Body()
    body: {
      smsEnabled?: boolean;
      whatsappEnabled?: boolean;
      emailEnabled?: boolean;
      pushEnabled?: boolean;
      marketingOptIn?: boolean;
    },
  ) {
    return this.prisma.notificationPreference.upsert({
      where: { userId: auth.sub },
      update: body,
      create: { userId: auth.sub, ...body },
    });
  }

  @Get('admin/overview')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN', 'AUDITOR')
  @ApiOperation({ summary: 'Admin: Templates, campaigns & delivery analytics' })
  async adminOverview() {
    const [templates, campaigns, recentLogs, channelStats] = await Promise.all([
      this.prisma.notificationTemplate.findMany(),
      this.prisma.notificationCampaign.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.notificationLog.findMany({
        include: { notification: { select: { title: true, eventType: true } } },
        orderBy: { createdAt: 'desc' },
        take: 40,
      }),
      this.prisma.notificationLog.groupBy({ by: ['channel'], _count: { id: true } }),
    ]);
    return { templates, campaigns, recentLogs, channelStats };
  }

  @Post('admin/campaigns')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN')
  @ApiOperation({ summary: 'Admin: Launch bulk notification campaign across SMS/WhatsApp/Email/In-App' })
  async sendCampaign(
    @CurrentUser() admin: AuthUser,
    @Body()
    body: {
      title: string;
      channel: NotificationChannel;
      communityId?: string;
      messageBody: string;
    },
  ) {
    const users = await this.prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        ...(body.communityId
          ? { communityMemberships: { some: { communityId: body.communityId, isActive: true } } }
          : {}),
      },
      select: { id: true, mobile: true, email: true },
    });

    const campaign = await this.prisma.notificationCampaign.create({
      data: {
        title: body.title,
        channel: body.channel,
        communityId: body.communityId,
        messageBody: body.messageBody,
        status: 'SENT',
        totalTarget: users.length,
        totalSent: users.length,
        createdBy: admin.sub,
      },
    });

    for (const u of users) {
      await this.queue.enqueue({
        userId: u.id,
        eventType: 'CAMPAIGN_BROADCAST',
        channel: body.channel,
        title: body.title,
        message: body.messageBody,
        recipientAddress: body.channel === 'EMAIL' ? u.email || undefined : u.mobile || undefined,
        metadata: { campaignId: campaign.id },
      });
    }

    return campaign;
  }
}
