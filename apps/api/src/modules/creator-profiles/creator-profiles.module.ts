import { Module } from '@nestjs/common';
import { CreatorProfilesService } from './creator-profiles.service';
import { CreatorProfilesController } from './creator-profiles.controller';
import { StorageModule } from '../../providers/storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [CreatorProfilesController],
  providers: [CreatorProfilesService],
  exports: [CreatorProfilesService],
})
export class CreatorProfilesModule {}
