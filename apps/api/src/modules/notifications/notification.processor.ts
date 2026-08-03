import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { NotificationsService, CreateNotificationParams } from './notifications.service';
import { QUEUE_NAMES } from '../../queues/queues.module';

@Processor(QUEUE_NAMES.NOTIFICATION)
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @Process('send-notification')
  async handleNotification(job: Job<CreateNotificationParams>): Promise<void> {
    this.logger.log(`Processing background notification for user: ${job.data.userId}`);
    await this.notificationsService.createAndSend(job.data);
  }
}
