import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';
import { NotificationChannel } from '@prisma/client';
import { PrismaService } from '../database/prisma.service';
import {
  EmailIntegrationService,
  SmsIntegrationService,
  WhatsappIntegrationService,
} from '../integrations/messaging-and-bbps.service';

export interface NotificationJobPayload {
  userId: string;
  eventType: string;
  channel: NotificationChannel;
  title: string;
  message: string;
  recipientAddress?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationQueueService.name);
  private queue?: Queue<NotificationJobPayload>;
  private worker?: Worker<NotificationJobPayload>;
  private useInMemory = true;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly sms: SmsIntegrationService,
    private readonly whatsapp: WhatsappIntegrationService,
    private readonly email: EmailIntegrationService,
  ) {}

  onModuleInit() {
    this.useInMemory = this.configService.get<boolean>('useInMemoryQueue') ?? true;
    const redisUrl = this.configService.get<string>('redisUrl') || 'redis://localhost:6379';

    if (!this.useInMemory) {
      const connection = { url: redisUrl };
      this.queue = new Queue<NotificationJobPayload>('notifications', { connection });
      this.worker = new Worker<NotificationJobPayload>(
        'notifications',
        async (job) => this.processJob(job.data),
        { connection },
      );
      this.logger.log('BullMQ Notification queue connected to Redis');
    } else {
      this.logger.log('Notification queue running in-memory (set USE_IN_MEMORY_QUEUE=false for Redis + BullMQ)');
    }
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
  }

  async enqueue(payload: NotificationJobPayload): Promise<void> {
    if (!this.useInMemory && this.queue) {
      await this.queue.add(payload.eventType, payload, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
      return;
    }
    setImmediate(() => {
      this.processJob(payload).catch((err) =>
        this.logger.error(`In-memory notification error: ${(err as Error).message}`),
      );
    });
  }

  private async processJob(payload: NotificationJobPayload): Promise<void> {
    const notification = await this.prisma.notification.create({
      data: {
        userId: payload.userId,
        eventType: payload.eventType,
        channel: payload.channel,
        title: payload.title,
        message: payload.message,
        metadata: (payload.metadata as object) ?? undefined,
      },
    });

    let provider = 'IN_APP';
    let providerMessageId = notification.id;

    if (payload.channel === 'SMS' && payload.recipientAddress) {
      const res = await this.sms.send({ to: payload.recipientAddress, body: payload.message });
      provider = res.provider;
      providerMessageId = res.messageId;
    } else if (payload.channel === 'WHATSAPP' && payload.recipientAddress) {
      const res = await this.whatsapp.send({ to: payload.recipientAddress, body: payload.message });
      provider = res.provider;
      providerMessageId = res.messageId;
    } else if (payload.channel === 'EMAIL' && payload.recipientAddress) {
      const res = await this.email.send({
        to: payload.recipientAddress,
        subject: payload.title,
        body: payload.message,
      });
      provider = res.provider;
      providerMessageId = res.messageId;
    }

    await this.prisma.notificationLog.create({
      data: {
        notificationId: notification.id,
        channel: payload.channel,
        provider,
        providerMessageId,
        status: 'DELIVERED',
        sentAt: new Date(),
      },
    });
  }
}
