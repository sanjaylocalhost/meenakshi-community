import { Global, Module } from '@nestjs/common';
import { CashfreeProvider } from '../../integrations/cashfree/cashfree.provider';
import { RazorpayProvider } from '../../integrations/razorpay/razorpay.provider';
import {
  EmailIntegrationService,
  SmsIntegrationService,
  WhatsappIntegrationService,
} from '../../integrations/messaging-and-bbps.service';
import { NotificationQueueService } from '../../jobs/notification.queue';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Global()
@Module({
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    CashfreeProvider,
    RazorpayProvider,
    SmsIntegrationService,
    WhatsappIntegrationService,
    EmailIntegrationService,
    NotificationQueueService,
  ],
  exports: [PaymentsService, NotificationQueueService],
})
export class PaymentsModule {}
