import { Body, Controller, Get, Module, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { assertVerifiedKyc } from '../../common/utils/eligibility.util';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Service 2: Chit Funds')
@Controller('chits')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChitsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('groups')
  @ApiOperation({ summary: 'List registered chit groups' })
  groups() {
    return this.prisma.chitGroup.findMany({ include: { _count: { select: { enrollments: true } } } });
  }

  @Get('my-passbook')
  @UseGuards(MembershipGuard)
  myPassbook(@CurrentUser() auth: AuthUser) {
    return this.prisma.chitEnrollment.findMany({
      where: { userId: auth.sub },
      include: { chitGroup: true },
    });
  }

  @Post('groups/:groupId/enroll')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Enroll in a chit group (requires verified KYC)' })
  async enroll(@CurrentUser() auth: AuthUser, @Param('groupId') groupId: string) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Chit Funds');
    const count = await this.prisma.chitEnrollment.count({ where: { chitGroupId: groupId } });
    return this.prisma.chitEnrollment.create({
      data: { chitGroupId: groupId, userId: auth.sub, ticketNumber: count + 1 },
    });
  }

  @Post('groups/:groupId/bid')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Submit auction bid request' })
  async bid(
    @CurrentUser() auth: AuthUser,
    @Param('groupId') groupId: string,
    @Body() body: { auctionMonth: number; bidAmount: number },
  ) {
    await assertVerifiedKyc(this.prisma, auth.sub, 'Chit Funds');
    return this.prisma.chitBid.create({
      data: {
        chitGroupId: groupId,
        userId: auth.sub,
        auctionMonth: body.auctionMonth,
        bidAmount: new Prisma.Decimal(body.bidAmount),
      },
    });
  }

  @Post('admin/groups')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'SERVICE_MANAGER')
  createGroup(
    @Body()
    body: {
      groupCode: string;
      name: string;
      chitValue: number;
      monthlyInstallment: number;
      durationMonths: number;
      maxMembers: number;
    },
  ) {
    return this.prisma.chitGroup.create({
      data: {
        groupCode: body.groupCode,
        name: body.name,
        chitValue: new Prisma.Decimal(body.chitValue),
        monthlyInstallment: new Prisma.Decimal(body.monthlyInstallment),
        durationMonths: body.durationMonths,
        maxMembers: body.maxMembers,
      },
    });
  }
}

@Module({ controllers: [ChitsController] })
export class ChitsModule {}
