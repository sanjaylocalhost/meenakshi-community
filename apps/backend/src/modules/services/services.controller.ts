import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { ServicesCatalogService } from './services.service';

@ApiTags('Dynamic Services & Eligibility')
@Controller('services')
export class ServicesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogService: ServicesCatalogService,
  ) {}

  @Get('catalog')
  @ApiOperation({ summary: 'Public catalog of enabled service categories' })
  async publicCatalog() {
    return this.prisma.service.findMany({
      include: { category: true },
      orderBy: { category: { sortOrder: 'asc' } },
    });
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Member Super App: My Services vs Available Services with eligibility checks' })
  dashboard(@CurrentUser() auth: AuthUser) {
    return this.catalogService.getDashboardServices(auth.sub);
  }

  @Post(':slug/enroll')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enroll or submit application for a service (enforces separate KYC eligibility)' })
  enroll(
    @CurrentUser() auth: AuthUser,
    @Param('slug') slug: string,
    @Body() formData: Record<string, unknown>,
  ) {
    return this.catalogService.enrollOrApply(auth.sub, slug, formData);
  }

  @Patch('admin/:serviceId/toggle')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'SERVICE_MANAGER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Enable or disable a service dynamically without mobile app release' })
  async toggleService(
    @CurrentUser() admin: AuthUser,
    @Param('serviceId') serviceId: string,
    @Body() body: { isGloballyEnabled: boolean },
  ) {
    const updated = await this.prisma.service.update({
      where: { id: serviceId },
      data: { isGloballyEnabled: body.isGloballyEnabled },
    });
    await this.prisma.auditLog.create({
      data: {
        adminUserId: admin.sub,
        actorType: 'ADMIN',
        actorId: admin.sub,
        action: 'SERVICE_TOGGLE',
        entityType: 'Service',
        entityId: serviceId,
        afterState: { isGloballyEnabled: body.isGloballyEnabled },
      },
    });
    return updated;
  }

  @Patch('admin/:serviceId/community/:communityId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'COMMUNITY_ADMIN', 'SERVICE_MANAGER')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Enable or disable a service for a specific community' })
  async toggleCommunityService(
    @Param('serviceId') serviceId: string,
    @Param('communityId') communityId: string,
    @Body() body: { isEnabled: boolean },
  ) {
    return this.prisma.communityService.upsert({
      where: { communityId_serviceId: { communityId, serviceId } },
      update: { isEnabled: body.isEnabled },
      create: { communityId, serviceId, isEnabled: body.isEnabled },
    });
  }
}
