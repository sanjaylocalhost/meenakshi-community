import { Body, Controller, Get, Module, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../database/prisma.service';
import { Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Admin RBAC, Audit Logs & Settings')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('roles')
  @Roles('SUPER_ADMIN', 'AUDITOR')
  roles() {
    return this.prisma.role.findMany({
      include: { rolePermissions: { include: { permission: true } }, _count: { select: { adminUsers: true } } },
    });
  }

  @Get('users')
  @Roles('SUPER_ADMIN', 'AUDITOR')
  adminUsers() {
    return this.prisma.adminUser.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        mobile: true,
        isActive: true,
        lastLoginAt: true,
        role: { select: { code: true, name: true } },
      },
    });
  }

  @Post('users')
  @Roles('SUPER_ADMIN')
  async createAdminUser(
    @Body() body: { email: string; password: string; fullName: string; roleCode: string; mobile?: string },
  ) {
    const role = await this.prisma.role.findUniqueOrThrow({ where: { code: body.roleCode } });
    const passwordHash = await bcrypt.hash(body.password, 10);
    return this.prisma.adminUser.create({
      data: {
        email: body.email,
        passwordHash,
        fullName: body.fullName,
        mobile: body.mobile,
        roleId: role.id,
      },
      select: { id: true, email: true, fullName: true, role: { select: { code: true, name: true } } },
    });
  }

  @Get('audit-logs')
  @Roles('SUPER_ADMIN', 'AUDITOR', 'FINANCE_ADMIN')
  auditLogs() {
    return this.prisma.auditLog.findMany({
      include: { adminUser: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  @Get('settings')
  @Roles('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'FINANCE_ADMIN')
  settings() {
    return this.prisma.appSetting.findMany();
  }
}

@Module({ controllers: [AdminController] })
export class AdminModule {}
