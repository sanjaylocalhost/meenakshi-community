import { Body, Controller, Get, Headers, Param, Post, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentGateway } from '@prisma/client';
import { Request } from 'express';
import { AuthUser, CurrentUser, Roles } from '../../common/decorators/auth.decorator';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { RolesGuard } from '../../guards/roles.guard';
import { CreatePaymentOrderDto, RefundPaymentDto } from './payments.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments & Webhooks')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('orders')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a unified Cashfree or Razorpay payment order (e.g. ₹2,150 membership)' })
  createOrder(@CurrentUser() user: AuthUser, @Body() dto: CreatePaymentOrderDto) {
    return this.paymentsService.createOrder(user.sub, dto);
  }

  @Post('webhooks/cashfree')
  @ApiOperation({ summary: 'Cashfree webhook receiver (verifies HMAC signature & activates membership)' })
  cashfreeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: Record<string, unknown>,
  ) {
    const raw = req.rawBody || Buffer.from(JSON.stringify(body));
    return this.paymentsService.handleWebhook(PaymentGateway.CASHFREE, raw, headers, body);
  }

  @Post('webhooks/razorpay')
  @ApiOperation({ summary: 'Razorpay webhook receiver (verifies HMAC signature & activates membership)' })
  razorpayWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers() headers: Record<string, string | string[] | undefined>,
    @Body() body: Record<string, unknown>,
  ) {
    const raw = req.rawBody || Buffer.from(JSON.stringify(body));
    return this.paymentsService.handleWebhook(PaymentGateway.RAZORPAY, raw, headers, body);
  }

  @Post('webhooks/sandbox-confirm')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dev-only helper to simulate a verified gateway webhook in local sandbox' })
  simulateSandboxWebhook(
    @Body() body: { gateway: PaymentGateway; orderNumber: string; paymentMethod?: string },
  ) {
    const payload =
      body.gateway === PaymentGateway.RAZORPAY
        ? {
            event: 'payment.captured',
            payload: {
              payment: {
                entity: {
                  id: `pay_sim_${Date.now()}`,
                  receipt: body.orderNumber,
                  method: body.paymentMethod || 'upi',
                },
              },
            },
          }
        : {
            type: 'PAYMENT_SUCCESS_WEBHOOK',
            data: {
              order: { order_id: body.orderNumber },
              payment: {
                cf_payment_id: `cf_sim_${Date.now()}`,
                payment_status: 'SUCCESS',
                payment_group: body.paymentMethod || 'UPI',
              },
            },
          };
    return this.paymentsService.handleWebhook(
      body.gateway,
      Buffer.from(JSON.stringify(payload)),
      {},
      payload,
      true,
    );
  }

  @Get('my-transactions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated member payment history, invoices & refunds' })
  myTransactions(@CurrentUser() user: AuthUser) {
    return this.paymentsService.getMyTransactions(user.sub);
  }

  @Get('admin/overview')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN', 'AUDITOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Finance Admin: Orders, webhook logs & double-entry ledger' })
  adminOverview() {
    return this.paymentsService.adminOverview();
  }

  @Post('admin/:orderId/refund')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN', 'FINANCE_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Finance Admin: Issue full or partial refund' })
  issueRefund(
    @CurrentUser() admin: AuthUser,
    @Param('orderId') orderId: string,
    @Body() dto: RefundPaymentDto,
  ) {
    return this.paymentsService.issueRefund(admin.sub, orderId, dto);
  }
}
