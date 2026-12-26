import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { AuthUser } from '../common/decorators/auth.decorator';

/**
 * Ensures a member holds an ACTIVE membership (paid ₹2,150 & verified via webhook)
 * before accessing member-only services.
 */
@Injectable()
export class MembershipGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;
    if (!user) throw new ForbiddenException('Authentication required');
    if (user.actorType === 'ADMIN') return true;

    const activeMembership = await this.prisma.membership.findFirst({
      where: {
        userId: user.sub,
        status: 'ACTIVE',
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (!activeMembership) {
      throw new ForbiddenException(
        'Active community membership (₹2,150) is required to access this feature.',
      );
    }
    return true;
  }
}
