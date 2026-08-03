import { Module } from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CampaignsController } from './campaigns.controller';
import { CampaignExpirationProcessor } from './campaign-expiration.processor';
import { AuditLogModule } from '../audit-logs/audit-log.module';

@Module({
  imports: [AuditLogModule],
  controllers: [CampaignsController],
  providers: [CampaignsService, CampaignExpirationProcessor],
  exports: [CampaignsService],
})
export class CampaignsModule {}
