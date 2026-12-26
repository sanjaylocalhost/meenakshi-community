import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';

@ApiTags('Service 10: Travel Schemes')
@Controller('travel')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TravelController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('packages')
  packages() {
    return this.prisma.travelPackage.findMany({ where: { isActive: true } });
  }

  @Get('my-bookings')
  @UseGuards(MembershipGuard)
  myBookings(@CurrentUser() auth: AuthUser) {
    return this.prisma.travelBooking.findMany({
      where: { userId: auth.sub },
      include: { travelPackage: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('packages/:packageId/book')
  @UseGuards(MembershipGuard)
  async book(
    @CurrentUser() auth: AuthUser,
    @Param('packageId') packageId: string,
    @Body() body: { travelers: number },
  ) {
    const pkg = await this.prisma.travelPackage.findUniqueOrThrow({ where: { id: packageId } });
    const total = Number(pkg.pricePerPerson) * (body.travelers || 1);
    return this.prisma.travelBooking.create({
      data: {
        bookingNo: `TRV-${Date.now()}`,
        travelPackageId: packageId,
        userId: auth.sub,
        travelers: body.travelers || 1,
        totalAmount: new Prisma.Decimal(total),
        status: 'CONFIRMED',
      },
    });
  }
}

@Module({ controllers: [TravelController] })
export class TravelModule {}
