import { Module } from '@nestjs/common';
import { BrandProfilesService } from './brand-profiles.service';
import { BrandProfilesController } from './brand-profiles.controller';
import { StorageModule } from '../../providers/storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [BrandProfilesController],
  providers: [BrandProfilesService],
  exports: [BrandProfilesService],
})
export class BrandProfilesModule {}
