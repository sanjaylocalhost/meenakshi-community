import { ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

export async function assertVerifiedKyc(prisma: PrismaService, userId: string, serviceName: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { kycStatus: true } });
  if (!user || user.kycStatus !== 'VERIFIED') {
    throw new ForbiddenException(
      `KYC verification is required before accessing ${serviceName}. Community membership alone does not grant access to regulated financial products.`,
    );
  }
}
