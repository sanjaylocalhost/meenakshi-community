import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';

@ApiTags('Service 9: FASTag')
@Controller('fastag')
@UseGuards(JwtAuthGuard, MembershipGuard)
@ApiBearerAuth()
export class FastagController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('vehicles')
  vehicles(@CurrentUser() auth: AuthUser) {
    return this.prisma.fastagVehicle.findMany({ where: { userId: auth.sub } });
  }

  @Post('vehicles')
  linkVehicle(
    @CurrentUser() auth: AuthUser,
    @Body() body: { vehicleNo: string; issuerBank: string },
  ) {
    return this.prisma.fastagVehicle.create({
      data: {
        userId: auth.sub,
        vehicleNo: body.vehicleNo.toUpperCase(),
        issuerBank: body.issuerBank,
        tagId: `TAG-${Date.now()}`,
      },
    });
  }

  @Post('vehicles/:id/recharge')
  recharge(@Param('id') id: string, @Body() body: { amount: number }) {
    return this.prisma.fastagVehicle.update({
      where: { id },
      data: { balance: { increment: new Prisma.Decimal(body.amount) } },
    });
  }
}

@Module({ controllers: [FastagController] })
export class FastagModule {}
