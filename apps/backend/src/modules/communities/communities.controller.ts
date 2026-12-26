import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as crypto from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Communities (Free Registration + Locality + Referral Bonus)')
@Controller('communities')
export class CommunitiesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOperation({ summary: 'List active communities with locality & member counts' })
  async listActive() {
    return this.prisma.community.findMany({
      where: { status: 'ACTIVE' },
      include: {
        _count: { select: { members: true, communityServices: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN', 'AUDITOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: List all communities including locality & referral details' })
  async listAll() {
    return this.prisma.community.findMany({
      include: {
        _count: { select: { members: true } },
        communityServices: { include: { service: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('register-free')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Free (no-fee) Community Registration with locality details & referral bonus points saved to PostgreSQL',
  })
  async registerFreeCommunity(
    @CurrentUser() auth: AuthUser,
    @Body()
    body: {
      name: string;
      category: string;
      locality: string;
      city: string;
      state: string;
      pincode: string;
      description?: string;
      contactPerson?: string;
      contactMobile?: string;
      referralCode?: string;
    },
  ) {
    const cleanPrefix = body.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8) || 'COMM';
    const code = `${cleanPrefix}-${crypto.randomInt(100, 999)}`;

    return this.prisma.$transaction(async (tx) => {
      let referrer: { id: string; referralCode: string | null } | null = null;
      if (body.referralCode?.trim()) {
        referrer = await tx.user.findUnique({
          where: { referralCode: body.referralCode.trim().toUpperCase() },
          select: { id: true, referralCode: true },
        });
      }

      const community = await tx.community.create({
        data: {
          code,
          name: body.name,
          category: body.category || 'LOCAL_COMMUNITY',
          locality: body.locality,
          city: body.city,
          state: body.state,
          pincode: body.pincode,
          description: body.description,
          contactPerson: body.contactPerson,
          contactMobile: body.contactMobile,
          isFreeRegistration: true,
          createdByUserId: auth.sub,
          referralCodeUsed: referrer?.referralCode || body.referralCode || null,
          status: 'ACTIVE',
        },
      });

      await tx.communityMember.create({
        data: {
          communityId: community.id,
          userId: auth.sub,
          role: 'COORDINATOR',
          isActive: true,
        },
      });

      // Enable active services for this new community automatically
      const services = await tx.service.findMany({ where: { isGloballyEnabled: true } });
      if (services.length > 0) {
        await tx.communityService.createMany({
          data: services.map((s) => ({
            communityId: community.id,
            serviceId: s.id,
            isEnabled: true,
          })),
          skipDuplicates: true,
        });
      }

      // Award +100 Bonus Points for free community registration
      let earnedPoints = 100;
      await tx.loyaltyTransaction.create({
        data: {
          userId: auth.sub,
          type: 'EARN',
          source: 'COMMUNITY_REGISTER_BONUS',
          points: 100,
          description: `Free community registered: ${community.name} (${community.locality})`,
          referenceId: community.id,
        },
      });

      // Referral bonus points if a valid referral code was used (and not self-referral)
      if (referrer && referrer.id !== auth.sub) {
        earnedPoints += 150;
        await tx.user.update({ where: { id: referrer.id }, data: { bonusPoints: { increment: 250 } } });
        await tx.loyaltyTransaction.createMany({
          data: [
            {
              userId: auth.sub,
              type: 'EARN',
              source: 'REFERRAL_BONUS',
              points: 150,
              description: `Community registration referral bonus (${referrer.referralCode})`,
              referenceId: community.id,
            },
            {
              userId: referrer.id,
              type: 'EARN',
              source: 'REFERRAL_BONUS',
              points: 250,
              description: `Referral reward: ${community.name} registered`,
              referenceId: community.id,
            },
          ],
        });
      }

      const updatedUser = await tx.user.update({
        where: { id: auth.sub },
        data: { bonusPoints: { increment: earnedPoints } },
        select: { bonusPoints: true, referralCode: true },
      });

      return {
        community,
        feeCharged: 0,
        bonusPointsEarned: earnedPoints,
        totalBonusPoints: updatedUser.bonusPoints,
      };
    });
  }

  @Post(':id/join-free')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join a community for free (₹0) with optional referral code bonus points' })
  async joinFree(
    @CurrentUser() auth: AuthUser,
    @Param('id') communityId: string,
    @Body() body: { referralCode?: string },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.communityMember.findUnique({
        where: { communityId_userId: { communityId, userId: auth.sub } },
      });

      const membership = await tx.communityMember.upsert({
        where: { communityId_userId: { communityId, userId: auth.sub } },
        update: { isActive: true },
        create: { communityId, userId: auth.sub, role: 'MEMBER', isActive: true },
      });

      let earned = 0;
      if (!existing) {
        earned = 50;
        await tx.loyaltyTransaction.create({
          data: {
            userId: auth.sub,
            type: 'EARN',
            source: 'COMMUNITY_JOIN_BONUS',
            points: 50,
            description: 'Joined community (Free registration)',
            referenceId: communityId,
          },
        });

        if (body?.referralCode?.trim()) {
          const referrer = await tx.user.findUnique({
            where: { referralCode: body.referralCode.trim().toUpperCase() },
          });
          if (referrer && referrer.id !== auth.sub) {
            earned += 100;
            await tx.user.update({ where: { id: referrer.id }, data: { bonusPoints: { increment: 150 } } });
            await tx.loyaltyTransaction.createMany({
              data: [
                {
                  userId: auth.sub,
                  type: 'EARN',
                  source: 'REFERRAL_BONUS',
                  points: 100,
                  description: `Joined with referral ${referrer.referralCode}`,
                  referenceId: communityId,
                },
                {
                  userId: referrer.id,
                  type: 'EARN',
                  source: 'REFERRAL_BONUS',
                  points: 150,
                  description: 'Friend joined community via your referral',
                  referenceId: communityId,
                },
              ],
            });
          }
        }

        await tx.user.update({
          where: { id: auth.sub },
          data: { bonusPoints: { increment: earned } },
        });
      }

      return { membership, feeCharged: 0, bonusPointsEarned: earned };
    });
  }

  @Post('select')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Select one or more communities (free)' })
  async selectCommunities(@CurrentUser() auth: AuthUser, @Body() body: { communityIds: string[] }) {
    const results = [];
    for (const communityId of body.communityIds) {
      const record = await this.prisma.communityMember.upsert({
        where: { communityId_userId: { communityId, userId: auth.sub } },
        update: { isActive: true },
        create: { communityId, userId: auth.sub, role: 'MEMBER' },
      });
      results.push(record);
    }
    return { selectedCount: results.length, memberships: results };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Create a new community' })
  async create(
    @Body()
    body: {
      code: string;
      name: string;
      description?: string;
      category: string;
      locality?: string;
      city?: string;
      state?: string;
      pincode?: string;
    },
  ) {
    return this.prisma.community.create({ data: body });
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'COMMUNITY_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin: Approve or suspend community' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' },
  ) {
    return this.prisma.community.update({ where: { id }, data: { status: body.status } });
  }
}
