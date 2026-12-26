import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, AuthUser } from '../common/decorators/auth.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;
    if (!user || user.actorType !== 'ADMIN' || !user.roleCode) {
      throw new ForbiddenException('Admin role required');
    }
    if (user.roleCode === 'SUPER_ADMIN' || requiredRoles.includes(user.roleCode)) {
      return true;
    }
    throw new ForbiddenException(`Role ${user.roleCode} lacks permission for this action`);
  }
}
