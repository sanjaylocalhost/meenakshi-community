import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ServicesCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns services split into My Services (enrolled) and Available Services,
   * reflecting dynamic Admin toggles and separate KYC/membership eligibility.
   */
  async getDashboardServices(userId: string) {
    const [user, activeMembership, services, enrollments] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        include: { communityMemberships: { where: { isActive: true } } },
      }),
      this.prisma.membership.findFirst({ where: { userId, status: 'ACTIVE' } }),
      this.prisma.service.findMany({
        where: { isGloballyEnabled: true },
        include: {
          category: true,
          communityServices: true,
        },
        orderBy: { category: { sortOrder: 'asc' } },
      }),
      this.prisma.memberService.findMany({
        where: { userId },
        include: { service: { include: { category: true } } },
      }),
    ]);

    const userCommunityIds = new Set(user?.communityMemberships.map((cm) => cm.communityId) || []);
    const enrolledIds = new Set(enrollments.map((e) => e.serviceId));

    const evaluated = services
      .filter((svc) => {
        if (userCommunityIds.size === 0) return true;
        return svc.communityServices.some(
          (cs) => userCommunityIds.has(cs.communityId) && cs.isEnabled,
        );
      })
      .map((svc) => {
        const hasMembership = !svc.requiresMembership || Boolean(activeMembership);
        const hasKyc = !svc.requiresKyc || user?.kycStatus === 'VERIFIED';
        const eligible = hasMembership && hasKyc;
        const blockReason = !hasMembership
          ? 'ACTIVE_MEMBERSHIP_REQUIRED'
          : !hasKyc
            ? 'KYC_VERIFICATION_REQUIRED'
            : null;

        return {
          ...svc,
          isEnrolled: enrolledIds.has(svc.id),
          eligible,
          blockReason,
        };
      });

    return {
      myServices: enrollments,
      availableServices: evaluated.filter((s) => !s.isEnrolled),
      allServices: evaluated,
    };
  }

  async enrollOrApply(userId: string, serviceSlug: string, formData: Record<string, unknown>) {
    const service = await this.prisma.service.findUnique({ where: { slug: serviceSlug } });
    if (!service || !service.isGloballyEnabled) {
      throw new NotFoundException('Service not found or currently disabled by admin');
    }

    const [user, activeMembership] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.membership.findFirst({ where: { userId, status: 'ACTIVE' } }),
    ]);

    if (service.requiresMembership && !activeMembership) {
      throw new ForbiddenException('Active ₹2,150 community membership required');
    }
    if (service.requiresKyc && user?.kycStatus !== 'VERIFIED') {
      throw new ForbiddenException(
        'KYC verification is required before enrolling in regulated financial services',
      );
    }

    const application = await this.prisma.serviceApplication.create({
      data: {
        userId,
        serviceId: service.id,
        status: service.requiresKyc ? 'UNDER_REVIEW' : 'APPROVED',
        formData: formData as Prisma.InputJsonValue,
      },
    });

    const enrollment = await this.prisma.memberService.upsert({
      where: { userId_serviceId: { userId, serviceId: service.id } },
      update: { status: 'ACTIVE', metadata: formData as Prisma.InputJsonValue },
      create: {
        userId,
        serviceId: service.id,
        enrollmentCode: `SVC-${service.slug.toUpperCase().slice(0, 4)}-${Date.now().toString().slice(-6)}`,
        metadata: formData as Prisma.InputJsonValue,
      },
    });

    return { application, enrollment };
  }
}
