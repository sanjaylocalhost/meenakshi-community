import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentGateway, PaymentStatus, Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../../database/prisma.service';
import { CashfreeProvider } from '../../integrations/cashfree/cashfree.provider';
import { RazorpayProvider } from '../../integrations/razorpay/razorpay.provider';
import { generateMembershipNumber } from '../../common/utils/crypto.util';
import { NotificationQueueService } from '../../jobs/notification.queue';
import { CreatePaymentOrderDto, RefundPaymentDto } from './payments.dto';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly cashfree: CashfreeProvider,
    private readonly razorpay: RazorpayProvider,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async createOrder(userId: string, dto: CreatePaymentOrderDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
    if (!user || (!user.isMobileVerified && !user.isEmailVerified)) {
      throw new ForbiddenException('Account verification (Mobile OTP or Google Auth) is required before payment');
    }

    const idempotencyKey = dto.idempotencyKey || `${userId}:${dto.purpose}:${Date.now()}:${uuidv4()}`;
    const existing = await this.prisma.paymentOrder.findUnique({
      where: { idempotencyKey },
    });
    if (existing) {
      return existing;
    }

    let orderAmount = dto.amount;
    if (dto.purpose === 'MEMBERSHIP_FEE' || dto.purpose === 'MEMBERSHIP_RENEWAL') {
      const plan = await this.prisma.membershipPlan.findFirst({ where: { isActive: true } });
      orderAmount = Number(plan?.feeAmount ?? this.configService.get<number>('membership.feeInr') ?? 2150);
    }

    const orderNumber = `ORD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const provider = dto.gateway === PaymentGateway.CASHFREE ? this.cashfree : this.razorpay;

    const gatewayOrder = await provider.createOrder({
      orderNumber,
      amountInr: orderAmount,
      currency: 'INR',
      customerId: user.id,
      customerName: user.profile?.fullName || 'Community Member',
      customerPhone: (user.mobile || '+919999999999'),
      customerEmail: user.email || undefined,
    });

    const created = await this.prisma.$transaction(async (tx) => {
      const order = await tx.paymentOrder.create({
        data: {
          userId,
          orderNumber,
          idempotencyKey,
          purpose: dto.purpose,
          referenceId: dto.referenceId,
          gateway: dto.gateway,
          gatewayOrderId: gatewayOrder.gatewayOrderId,
          amount: new Prisma.Decimal(orderAmount),
          status: PaymentStatus.PENDING,
          metadata: gatewayOrder.raw as Prisma.InputJsonValue,
        },
      });

      if (dto.purpose === 'MEMBERSHIP_FEE') {
        const plan = await tx.membershipPlan.findFirstOrThrow({ where: { isActive: true } });
        const existingPending = await tx.membership.findFirst({
          where: { userId, status: 'PENDING_PAYMENT' },
        });
        const membership =
          existingPending ||
          (await tx.membership.create({
            data: {
              userId,
              planId: plan.id,
              membershipNumber: generateMembershipNumber(),
              status: 'PENDING_PAYMENT',
            },
          }));

        await tx.membershipPayment.create({
          data: {
            membershipId: membership.id,
            paymentOrderId: order.id,
            amount: new Prisma.Decimal(orderAmount),
            status: PaymentStatus.PENDING,
          },
        });
      }

      return order;
    });

    return {
      order: created,
      gatewayCheckout: {
        gateway: dto.gateway,
        gatewayOrderId: gatewayOrder.gatewayOrderId,
        paymentSessionId: gatewayOrder.paymentSessionId,
        checkoutKey: gatewayOrder.checkoutKey,
        mode: gatewayOrder.mode,
      },
    };
  }

  async handleWebhook(
    gateway: PaymentGateway,
    rawBody: Buffer,
    headers: Record<string, string | string[] | undefined>,
    parsedPayload: Record<string, unknown>,
    skipSignatureCheck = false,
  ) {
    const provider = gateway === PaymentGateway.CASHFREE ? this.cashfree : this.razorpay;
    const signatureValid = skipSignatureCheck
      ? process.env.NODE_ENV !== 'production'
      : provider.verifyWebhookSignature(rawBody, headers);

    if (!signatureValid) {
      await this.prisma.paymentWebhook.create({
        data: {
          gateway,
          eventType: String(parsedPayload.event || parsedPayload.type || 'UNKNOWN'),
          signatureValid: false,
          payload: parsedPayload as Prisma.InputJsonValue,
          errorMessage: 'Invalid webhook HMAC signature',
        },
      });
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const { orderNumber, gatewayPaymentId, paymentStatus, paymentMethod, eventType, eventId } =
      this.extractGatewayFields(gateway, parsedPayload);

    if (eventId) {
      const duplicateEvent = await this.prisma.paymentWebhook.findUnique({ where: { eventId } });
      if (duplicateEvent?.processed) {
        return { received: true, idempotentDuplicate: true };
      }
    }

    const order = await this.prisma.paymentOrder.findFirst({
      where: { OR: [{ orderNumber }, { gatewayOrderId: orderNumber }] },
      include: { user: true },
    });

    const webhookLog = await this.prisma.paymentWebhook.create({
      data: {
        paymentOrderId: order?.id,
        gateway,
        eventType,
        eventId: eventId || undefined,
        signatureValid: true,
        payload: parsedPayload as Prisma.InputJsonValue,
      },
    });

    if (!order) {
      this.logger.warn(`Webhook received for unknown order ${orderNumber}`);
      return { received: true, warning: 'Order not found' };
    }

    // Idempotency guard: never re-process an already SUCCESS order
    if (order.status === PaymentStatus.SUCCESS) {
      await this.prisma.paymentWebhook.update({
        where: { id: webhookLog.id },
        data: { processed: true, processedAt: new Date() },
      });
      return { received: true, idempotentDuplicate: true };
    }

    if (paymentStatus === PaymentStatus.SUCCESS) {
      const activation = await this.finalizeSuccessfulPayment(order.id, gateway, gatewayPaymentId, paymentMethod, parsedPayload);
      await this.prisma.paymentWebhook.update({
        where: { id: webhookLog.id },
        data: { processed: true, processedAt: new Date() },
      });

      // Dispatch async notifications
      await this.notificationQueue.enqueue({
        userId: order.userId,
        eventType: 'PAYMENT_SUCCESSFUL',
        channel: 'IN_APP',
        title: `Payment Confirmed (₹${Number(order.amount)})`,
        message: `Receipt ${activation.invoice.invoiceNumber} generated for ${order.purpose}.`,
        metadata: { orderId: order.id, invoiceNumber: activation.invoice.invoiceNumber },
      });

      if (activation.membershipNumber && order.user.mobile) {
        await this.notificationQueue.enqueue({
          userId: order.userId,
          eventType: 'MEMBERSHIP_ACTIVATED',
          channel: 'WHATSAPP',
          title: 'Membership Activated',
          message: `Welcome! Your Meenakshi Community Membership ${activation.membershipNumber} is ACTIVE.`,
          recipientAddress: order.user.mobile,
        });
      }

      return { received: true, status: PaymentStatus.SUCCESS, ...activation };
    }

    await this.prisma.$transaction([
      this.prisma.paymentOrder.update({ where: { id: order.id }, data: { status: paymentStatus } }),
      this.prisma.paymentTransaction.create({
        data: {
          paymentOrderId: order.id,
          gateway,
          gatewayPaymentId,
          paymentMethod,
          amount: order.amount,
          status: paymentStatus,
          rawResponse: parsedPayload as Prisma.InputJsonValue,
        },
      }),
      this.prisma.paymentWebhook.update({
        where: { id: webhookLog.id },
        data: { processed: true, processedAt: new Date() },
      }),
    ]);

    return { received: true, status: paymentStatus };
  }

  private async finalizeSuccessfulPayment(
    orderId: string,
    gateway: PaymentGateway,
    gatewayPaymentId: string | undefined,
    paymentMethod: string | undefined,
    rawResponse: Record<string, unknown>,
  ) {
    const gstPercent = this.configService.get<number>('membership.gstPercent') ?? 18;

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.paymentOrder.update({
        where: { id: orderId },
        data: { status: PaymentStatus.SUCCESS },
        include: { membershipPayment: { include: { membership: { include: { plan: true } } } } },
      });

      await tx.paymentTransaction.create({
        data: {
          paymentOrderId: order.id,
          gateway,
          gatewayPaymentId: gatewayPaymentId || `pay_${Date.now()}`,
          paymentMethod: paymentMethod || 'UPI',
          amount: order.amount,
          status: PaymentStatus.SUCCESS,
          settledAt: new Date(),
          rawResponse: rawResponse as Prisma.InputJsonValue,
        },
      });

      let membershipNumber: string | undefined;
      if (order.membershipPayment) {
        const mem = order.membershipPayment.membership;
        const validUntil = new Date(Date.now() + mem.plan.durationDays * 86400_000);
        await tx.membershipPayment.update({
          where: { id: order.membershipPayment.id },
          data: { status: PaymentStatus.SUCCESS, paidAt: new Date() },
        });
        const activeMem = await tx.membership.update({
          where: { id: mem.id },
          data: {
            status: 'ACTIVE',
            activatedAt: mem.activatedAt || new Date(),
            expiresAt: validUntil,
            renewedCount: order.purpose === 'MEMBERSHIP_RENEWAL' ? { increment: 1 } : mem.renewedCount,
          },
        });
        membershipNumber = activeMem.membershipNumber;

        await tx.membershipCard.upsert({
          where: { membershipId: mem.id },
          update: { validUntil, isRevoked: false },
          create: {
            membershipId: mem.id,
            userId: mem.userId,
            cardNumber: `UC-${mem.membershipNumber.replace('MEM-', '')}`,
            qrPayload: JSON.stringify({
              membershipNumber: mem.membershipNumber,
              userId: mem.userId,
              tier: 'STANDARD',
            }),
            validUntil,
          },
        });
      }

      const total = Number(order.amount);
      const subtotal = Number((total / (1 + gstPercent / 100)).toFixed(2));
      const gstAmount = Number((total - subtotal).toFixed(2));
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

      const invoice = await tx.invoice.create({
        data: {
          paymentOrderId: order.id,
          invoiceNumber,
          subtotal: new Prisma.Decimal(subtotal),
          gstAmount: new Prisma.Decimal(gstAmount),
          totalAmount: order.amount,
        },
      });

      // Double-entry financial ledger
      await tx.financialLedger.createMany({
        data: [
          {
            accountCode: 'PLATFORM_CASH',
            referenceType: 'PAYMENT_ORDER',
            referenceId: order.id,
            entryType: 'DEBIT',
            amount: order.amount,
            description: `${gateway} settlement for ${order.purpose}`,
          },
          {
            accountCode: `${order.purpose}_REVENUE`,
            referenceType: 'PAYMENT_ORDER',
            referenceId: order.id,
            entryType: 'CREDIT',
            amount: new Prisma.Decimal(subtotal),
            description: `Net revenue (${invoiceNumber})`,
          },
          {
            accountCode: 'GST_PAYABLE',
            referenceType: 'PAYMENT_ORDER',
            referenceId: order.id,
            entryType: 'CREDIT',
            amount: new Prisma.Decimal(gstAmount),
            description: `GST ${gstPercent}% (${invoiceNumber})`,
          },
        ],
      });

      return { invoice, membershipNumber };
    });
  }

  private extractGatewayFields(gateway: PaymentGateway, payload: Record<string, unknown>) {
    if (gateway === PaymentGateway.RAZORPAY) {
      const entity = ((payload.payload as Record<string, unknown>)?.payment as Record<string, unknown>)
        ?.entity as Record<string, unknown> | undefined;
      const event = String(payload.event || 'payment.captured');
      const status =
        event === 'payment.captured' || event === 'order.paid'
          ? PaymentStatus.SUCCESS
          : event === 'payment.failed'
            ? PaymentStatus.FAILED
            : PaymentStatus.PROCESSING;
      return {
        eventType: event,
        eventId: String(payload.account_id || '') + String(entity?.id || ''),
        orderNumber: String(entity?.receipt || entity?.order_id || payload.orderNumber || ''),
        gatewayPaymentId: entity?.id ? String(entity.id) : undefined,
        paymentMethod: entity?.method ? String(entity.method).toUpperCase() : 'UPI',
        paymentStatus: status,
      };
    }

    // Cashfree format
    const data = (payload.data as Record<string, unknown>) || payload;
    const orderObj = (data.order as Record<string, unknown>) || {};
    const paymentObj = (data.payment as Record<string, unknown>) || {};
    const rawStatus = String(paymentObj.payment_status || payload.status || 'SUCCESS').toUpperCase();
    const status =
      rawStatus === 'SUCCESS'
        ? PaymentStatus.SUCCESS
        : rawStatus === 'FAILED'
          ? PaymentStatus.FAILED
          : PaymentStatus.PROCESSING;

    return {
      eventType: String(payload.type || 'PAYMENT_SUCCESS_WEBHOOK'),
      eventId: paymentObj.cf_payment_id ? String(paymentObj.cf_payment_id) : undefined,
      orderNumber: String(orderObj.order_id || payload.orderNumber || ''),
      gatewayPaymentId: paymentObj.cf_payment_id ? String(paymentObj.cf_payment_id) : undefined,
      paymentMethod: String(paymentObj.payment_group || 'UPI').toUpperCase(),
      paymentStatus: status,
    };
  }

  async issueRefund(adminId: string, orderId: string, dto: RefundPaymentDto) {
    const order = await this.prisma.paymentOrder.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Payment order not found');
    if (order.status !== PaymentStatus.SUCCESS && order.status !== PaymentStatus.PARTIALLY_REFUNDED) {
      throw new BadRequestException('Only successful payments can be refunded');
    }
    const isFull = dto.amount >= Number(order.amount);

    return this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: {
          paymentOrderId: order.id,
          gatewayRefundId: `rfnd_${Date.now()}`,
          amount: new Prisma.Decimal(dto.amount),
          reason: dto.reason,
          status: PaymentStatus.REFUNDED,
          initiatedBy: adminId,
          processedAt: new Date(),
        },
      });
      await tx.paymentOrder.update({
        where: { id: order.id },
        data: { status: isFull ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED },
      });
      await tx.financialLedger.create({
        data: {
          accountCode: 'REFUNDS',
          referenceType: 'REFUND',
          referenceId: refund.id,
          entryType: 'DEBIT',
          amount: new Prisma.Decimal(dto.amount),
          description: `Refund issued: ${dto.reason}`,
        },
      });
      await tx.auditLog.create({
        data: {
          adminUserId: adminId,
          actorType: 'ADMIN',
          actorId: adminId,
          action: 'PAYMENT_REFUND',
          entityType: 'PaymentOrder',
          entityId: order.id,
          afterState: { refundAmount: dto.amount, reason: dto.reason },
        },
      });
      return refund;
    });
  }

  async getMyTransactions(userId: string) {
    return this.prisma.paymentOrder.findMany({
      where: { userId },
      include: { transactions: true, invoice: true, refunds: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async adminOverview() {
    const [orders, webhooks, ledger] = await Promise.all([
      this.prisma.paymentOrder.findMany({
        include: {
          user: { select: { mobile: true, profile: { select: { fullName: true } } } },
          invoice: true,
          refunds: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.paymentWebhook.findMany({ orderBy: { receivedAt: 'desc' }, take: 50 }),
      this.prisma.financialLedger.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    ]);
    return { orders, webhooks, ledger };
  }
}
