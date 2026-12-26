import { Body, Controller, Get, Module, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { MembershipGuard } from '../../guards/membership.guard';
import { RolesGuard } from '../../guards/roles.guard';

@ApiTags('Service 1: E-commerce')
@Controller('ecommerce')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EcommerceController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('products')
  @ApiOperation({ summary: 'Browse e-commerce product catalogue' })
  products() {
    return this.prisma.ecommerceProduct.findMany({ where: { isActive: true } });
  }

  @Post('orders')
  @UseGuards(MembershipGuard)
  @ApiOperation({ summary: 'Place an e-commerce order' })
  async placeOrder(
    @CurrentUser() auth: AuthUser,
    @Body() body: { items: Array<{ productId: string; quantity: number }> },
  ) {
    const productIds = body.items.map((i) => i.productId);
    const products = await this.prisma.ecommerceProduct.findMany({ where: { id: { in: productIds } } });
    const priceMap = new Map(products.map((p) => [p.id, Number(p.price)]));
    const total = body.items.reduce((sum, item) => sum + (priceMap.get(item.productId) || 0) * item.quantity, 0);

    return this.prisma.ecommerceOrder.create({
      data: {
        orderNo: `ECO-${Date.now()}`,
        userId: auth.sub,
        itemsJson: body.items as unknown as Prisma.InputJsonValue,
        totalAmount: new Prisma.Decimal(total),
        deliveryStatus: 'PLACED',
        paymentStatus: 'PENDING',
      },
    });
  }

  @Get('orders/my')
  myOrders(@CurrentUser() auth: AuthUser) {
    return this.prisma.ecommerceOrder.findMany({ where: { userId: auth.sub }, orderBy: { createdAt: 'desc' } });
  }

  @Post('admin/products')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'SERVICE_MANAGER')
  createProduct(@Body() body: { sku: string; name: string; category: string; price: number; stock: number; description?: string }) {
    return this.prisma.ecommerceProduct.create({
      data: { ...body, price: new Prisma.Decimal(body.price) },
    });
  }

  @Patch('admin/orders/:id/status')
  @UseGuards(RolesGuard)
  @Roles('SUPER_ADMIN', 'SERVICE_MANAGER', 'OPERATIONS_ADMIN')
  updateDelivery(@Param('id') id: string, @Body() body: { deliveryStatus: string }) {
    return this.prisma.ecommerceOrder.update({ where: { id }, data: { deliveryStatus: body.deliveryStatus } });
  }
}

@Module({ controllers: [EcommerceController] })
export class EcommerceModule {}
