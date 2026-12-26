import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyHmacSignature } from '../../common/utils/crypto.util';
import {
  CreateGatewayOrderInput,
  GatewayOrderResult,
  PaymentGatewayProvider,
} from '../payment-gateway.interface';

@Injectable()
export class RazorpayProvider implements PaymentGatewayProvider {
  private readonly logger = new Logger(RazorpayProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async createOrder(input: CreateGatewayOrderInput): Promise<GatewayOrderResult> {
    const keyId = this.configService.get<string>('razorpay.keyId') || '';
    const keySecret = this.configService.get<string>('razorpay.keySecret') || '';
    const hasRealKeys = Boolean(keyId && keySecret && !keyId.includes('your_key'));

    if (!hasRealKeys) {
      this.logger.warn(`Razorpay keys not configured; creating local sandbox order for ${input.orderNumber}`);
      return {
        gatewayOrderId: `order_rzp_${input.orderNumber}`,
        checkoutKey: keyId || 'rzp_test_sandbox',
        mode: 'SANDBOX_FALLBACK',
        raw: { simulated: true, receipt: input.orderNumber, amount: Math.round(input.amountInr * 100) },
      };
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: Math.round(input.amountInr * 100), // paise
        currency: input.currency,
        receipt: input.orderNumber,
        notes: {
          customerId: input.customerId,
          customerPhone: input.customerPhone,
        },
      }),
    });

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok) {
      throw new Error(`Razorpay order error: ${JSON.stringify(data)}`);
    }

    return {
      gatewayOrderId: String(data.id),
      checkoutKey: keyId,
      mode: 'LIVE',
      raw: data,
    };
  }

  verifyWebhookSignature(
    rawBody: string | Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): boolean {
    const signature = String(headers['x-razorpay-signature'] || '');
    const secret = this.configService.get<string>('razorpay.webhookSecret') || '';
    return verifyHmacSignature(rawBody, signature, secret, 'hex');
  }
}
