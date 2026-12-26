import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Member Directory & Invitations')
@Controller('members')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MembersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('local-search')
  @ApiOperation({ summary: 'Search local professionals, shops, services & communities by keyword and locality' })
  async localSearch(
    @Query('q') q?: string,
    @Query('locality') locality?: string,
  ) {
    const keyword = (q || '').trim();
    const loc = (locality || '').trim();

    const [members, communities, services, products] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          status: 'ACTIVE',
          profile: {
            isDirectoryOpen: true,
            ...(keyword
              ? {
                  OR: [
                    { fullName: { contains: keyword, mode: 'insensitive' } },
                    { occupation: { contains: keyword, mode: 'insensitive' } },
                    { bio: { contains: keyword, mode: 'insensitive' } },
                  ],
                }
              : {}),
          },
          ...(loc
            ? {
                OR: [
                  {
                    addresses: {
                      some: {
                        OR: [
                          { line1: { contains: loc, mode: 'insensitive' } },
                          { city: { contains: loc, mode: 'insensitive' } },
                          { pincode: { contains: loc, mode: 'insensitive' } },
                        ],
                      },
                    },
                  },
                  {
                    communityMemberships: {
                      some: {
                        community: {
                          OR: [
                            { locality: { contains: loc, mode: 'insensitive' } },
                            { city: { contains: loc, mode: 'insensitive' } },
                            { pincode: { contains: loc, mode: 'insensitive' } },
                          ],
                        },
                      },
                    },
                  },
                ],
              }
            : {}),
        },
        select: {
          id: true,
          mobile: true,
          kycStatus: true,
          profile: {
            select: { fullName: true, occupation: true, bio: true, avatarUrl: true },
          },
          addresses: {
            where: { isDefault: true },
            select: { line1: true, city: true, pincode: true },
            take: 1,
          },
          communityMemberships: {
            select: { community: { select: { id: true, name: true, locality: true, city: true } } },
            take: 1,
          },
        },
        take: 30,
      }),
      this.prisma.community.findMany({
        where: {
          status: 'ACTIVE',
          ...(keyword
            ? {
                OR: [
                  { name: { contains: keyword, mode: 'insensitive' } },
                  { category: { contains: keyword, mode: 'insensitive' } },
                  { locality: { contains: keyword, mode: 'insensitive' } },
                ],
              }
            : {}),
          ...(loc
            ? {
                OR: [
                  { locality: { contains: loc, mode: 'insensitive' } },
                  { city: { contains: loc, mode: 'insensitive' } },
                  { pincode: { contains: loc, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        include: { _count: { select: { members: true } } },
        take: 15,
      }),
      this.prisma.service.findMany({
        where: {
          isGloballyEnabled: true,
          ...(keyword
            ? {
                OR: [
                  { name: { contains: keyword, mode: 'insensitive' } },
                  { description: { contains: keyword, mode: 'insensitive' } },
                  { partnerName: { contains: keyword, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        take: 12,
      }),
      this.prisma.ecommerceProduct.findMany({
        where: {
          isActive: true,
          ...(keyword
            ? {
                OR: [
                  { name: { contains: keyword, mode: 'insensitive' } },
                  { category: { contains: keyword, mode: 'insensitive' } },
                  { description: { contains: keyword, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        take: 12,
      }),
    ]);

    return {
      providers: members.map((m) => ({
        id: m.id,
        name: m.profile?.fullName || 'Community Member',
        occupation: m.profile?.occupation || 'Member',
        bio: m.profile?.bio || '',
        locality: m.addresses[0]?.line1 || m.communityMemberships[0]?.community.locality || 'Local Area',
        city: m.addresses[0]?.city || m.communityMemberships[0]?.community.city || '',
        pincode: m.addresses[0]?.pincode || '',
        community: m.communityMemberships[0]?.community.name || 'Meenakshi Community',
        mobile: m.mobile || '',
        kycVerified: m.kycStatus === 'VERIFIED',
      })),
      communities,
      services,
      products,
    };
  }

  @Get('directory')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Member-to-member discovery directory (active members only)' })
  async directory(@Query('communityId') communityId?: string, @Query('search') search?: string) {
    return this.prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        profile: {
          isDirectoryOpen: true,
          ...(search ? { fullName: { contains: search, mode: 'insensitive' } } : {}),
        },
        ...(communityId
          ? { communityMemberships: { some: { communityId, isActive: true } } }
          : {}),
      },
      select: {
        id: true,
        kycStatus: true,
        profile: {
          select: { fullName: true, occupation: true, bio: true, avatarUrl: true },
        },
        memberships: {
          where: { status: 'ACTIVE' },
          select: { membershipNumber: true },
          take: 1,
        },
        communityMemberships: {
          select: { community: { select: { id: true, name: true, city: true } } },
        },
      },
      take: 50,
    });
  }

  @Post('invitations')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Invite a new member to a community' })
  async invite(
    @CurrentUser() auth: AuthUser,
    @Body() body: { communityId: string; inviteeMobile: string; inviteeName?: string },
  ) {
    const inviteCode = `INV-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    return this.prisma.memberInvitation.create({
      data: {
        invitedById: auth.sub,
        communityId: body.communityId,
        inviteeMobile: body.inviteeMobile,
        inviteeName: body.inviteeName,
        inviteCode,
      },
    });
  }

  @Get('admin/list')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN', 'CUSTOMER_SUPPORT', 'AUDITOR')
  @ApiOperation({ summary: 'Admin CRM: List all members with KYC & membership status' })
  async adminList(@Query('kycStatus') kycStatus?: string) {
    return this.prisma.user.findMany({
      where: kycStatus ? { kycStatus: kycStatus as never } : undefined,
      include: {
        profile: true,
        memberships: { orderBy: { createdAt: 'desc' }, take: 1 },
        communityMemberships: { include: { community: { select: { name: true } } } },
        documents: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
