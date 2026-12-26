import { Body, Controller, Delete, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Advertisements & Promotions')
@Controller('advertisements')
export class AdvertisementsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  activeAds() {
    return this.prisma.advertisement.findMany({ where: { isActive: true }, orderBy: { createdAt: 'desc' } });
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN')
  @ApiBearerAuth()
  createAd(@Body() body: { title: string; subtitle?: string; placement?: string; targetRoute?: string }) {
    return this.prisma.advertisement.create({ data: body });
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN')
  @ApiBearerAuth()
  removeAd(@Param('id') id: string) {
    return this.prisma.advertisement.delete({ where: { id } });
  }
}

@Module({ controllers: [AdvertisementsController] })
export class AdvertisementsModule {}
