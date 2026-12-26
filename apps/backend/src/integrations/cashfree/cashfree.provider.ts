import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyHmacSignature } from '../../common/utils/crypto.util';
import {
  CreateGatewayOrderInput,
  GatewayOrderResult,
  PaymentGatewayProvider,
} from '../payment-gateway.interface';

@Injectable()
export class CashfreeProvider implements PaymentGatewayProvider {
  private readonly logger = new Logger(CashfreeProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async createOrder(input: CreateGatewayOrderInput): Promise<GatewayOrderResult> {
    const appId = this.configService.get<string>('cashfree.appId') || '';
    const secretKey = this.configService.get<string>('cashfree.secretKey') || '';
    const env = this.configService.get<string>('cashfree.env') || 'SANDBOX';

    const hasRealKeys = Boolean(appId && secretKey && !appId.startsWith('your-'));
    if (!hasRealKeys) {
      this.logger.warn(`Cashfree keys not configured; creating local sandbox order for ${input.orderNumber}`);
      return {
        gatewayOrderId: `cf_order_${input.orderNumber}`,
        paymentSessionId: `session_cf_${input.orderNumber}`,
        mode: 'SANDBOX_FALLBACK',
        raw: { simulated: true, order_id: input.orderNumber, order_amount: input.amountInr },
      };
    }

    const baseUrl = env === 'PRODUCTION' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
    const response = await fetch(`${baseUrl}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-version': '2023-08-01',
        'x-client-id': appId,
        'x-client-secret': secretKey,
      },
      body: JSON.stringify({
        order_id: input.orderNumber,
        order_amount: input.amountInr,
        order_currency: input.currency,
        customer_details: {
          customer_id: input.customerId,
          customer_name: input.customerName,
          customer_phone: input.customerPhone.replace(/^\+91/, ''),
          customer_email: input.customerEmail || 'member@unitycommunity.in',
        },
        order_meta: input.returnUrl ? { return_url: input.returnUrl } : undefined,
      }),
    });

    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok) {
      throw new Error(`Cashfree order error: ${JSON.stringify(data)}`);
    }

    return {
      gatewayOrderId: String(data.cf_order_id || input.orderNumber),
      paymentSessionId: String(data.payment_session_id || ''),
      mode: 'LIVE',
      raw: data,
    };
  }

  verifyWebhookSignature(
    rawBody: string | Buffer,
    headers: Record<string, string | string[] | undefined>,
  ): boolean {
    const signature = String(headers['x-webhook-signature'] || '');
    const timestamp = String(headers['x-webhook-timestamp'] || '');
    const secret = this.configService.get<string>('cashfree.webhookSecret') || '';
    const signedPayload = timestamp ? `${timestamp}${rawBody.toString('utf8')}` : rawBody;
    return verifyHmacSignature(signedPayload, signature, secret, 'base64');
  }
}
