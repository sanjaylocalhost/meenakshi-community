export interface CreateGatewayOrderInput {
  orderNumber: string;
  amountInr: number;
  currency: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  returnUrl?: string;
}

export interface GatewayOrderResult {
  gatewayOrderId: string;
  paymentSessionId?: string;
  checkoutKey?: string;
  mode: 'LIVE' | 'SANDBOX_FALLBACK';
  raw: Record<string, unknown>;
}

export interface PaymentGatewayProvider {
  createOrder(input: CreateGatewayOrderInput): Promise<GatewayOrderResult>;
  verifyWebhookSignature(rawBody: string | Buffer, headers: Record<string, string | string[] | undefined>): boolean;
}
