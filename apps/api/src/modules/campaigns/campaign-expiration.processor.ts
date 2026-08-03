import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { PrismaService } from '../../prisma/prisma.service';
import { QUEUE_NAMES } from '../../queues/queues.module';
import { CampaignStatus } from '@prisma/client';

@Processor(QUEUE_NAMES.CAMPAIGN_EXPIRATION)
export class CampaignExpirationProcessor {
  private readonly logger = new Logger(CampaignExpirationProcessor.name);

  constructor(private readonly prisma: PrismaService) {}

  @Process('check-expirations')
  async handleExpirations(_job: Job): Promise<void> {
    this.logger.log('Executing campaign expiration check...');
    const now = new Date();

    const result = await this.prisma.campaign.updateMany({
      where: {
        status: CampaignStatus.PUBLISHED,
        deadline: { lte: now },
      },
      data: {
        status: CampaignStatus.CLOSED,
        closedAt: now,
      },
    });

    if (result.count > 0) {
      this.logger.log(`Closed ${result.count} expired campaigns.`);
    }
  }
}
