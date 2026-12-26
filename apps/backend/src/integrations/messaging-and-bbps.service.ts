import { Injectable, Logger } from '@nestjs/common';

export interface DispatchMessageInput {
  to: string;
  subject?: string;
  body: string;
  dltTemplateId?: string;
}

@Injectable()
export class SmsIntegrationService {
  private readonly logger = new Logger(SmsIntegrationService.name);
  async send(input: DispatchMessageInput): Promise<{ provider: string; messageId: string }> {
    this.logger.log(`[SMS -> ${input.to}] ${input.body}`);
    return { provider: process.env.SMS_PROVIDER || 'MOCK_DLT', messageId: `sms_${Date.now()}` };
  }
}

@Injectable()
export class WhatsappIntegrationService {
  private readonly logger = new Logger(WhatsappIntegrationService.name);
  async send(input: DispatchMessageInput): Promise<{ provider: string; messageId: string }> {
    this.logger.log(`[WhatsApp -> ${input.to}] ${input.body}`);
    return { provider: 'WHATSAPP_BUSINESS_API', messageId: `wa_${Date.now()}` };
  }
}

@Injectable()
export class EmailIntegrationService {
  private readonly logger = new Logger(EmailIntegrationService.name);
  async send(input: DispatchMessageInput): Promise<{ provider: string; messageId: string }> {
    this.logger.log(`[Email -> ${input.to}] ${input.subject || 'Notification'}`);
    return { provider: process.env.EMAIL_PROVIDER || 'AWS_SES', messageId: `mail_${Date.now()}` };
  }
}

@Injectable()
export class RechargeProviderService {
  private readonly logger = new Logger(RechargeProviderService.name);
  async processBillOrRecharge(payload: {
    serviceType: string;
    operator: string;
    consumerNo: string;
    amount: number;
  }): Promise<{ txnRef: string; status: 'SUCCESS' | 'PENDING' }> {
    this.logger.log(`[BBPS/FASTag] ${payload.serviceType} ${payload.operator} ${payload.consumerNo} ₹${payload.amount}`);
    return { txnRef: `BBPS-${Date.now()}`, status: 'SUCCESS' };
  }
}
