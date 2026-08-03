import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { allConfigs } from './config/configuration';
import { validateEnv } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { QueuesModule } from './queues/queues.module';
import { EmailModule } from './providers/email/email.module';
import { StorageModule } from './providers/storage/storage.module';
import { PaymentModule } from './providers/payment/payment.module';
import { AuthModule } from './modules/auth/auth.module';
import { AuditLogModule } from './modules/audit-logs/audit-log.module';
import { CreatorProfilesModule } from './modules/creator-profiles/creator-profiles.module';
import { BrandProfilesModule } from './modules/brand-profiles/brand-profiles.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AdminModule } from './modules/admin/admin.module';

@Module({
  imports: [
    // ── Config ────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      load: allConfigs,
      validate: validateEnv,
      cache: true,
    }),

    // ── Rate Limiting ─────────────────────────────────────────────
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          name: 'short',
          ttl: 1000,
          limit: 20,
        },
        {
          name: 'medium',
          ttl: configService.get<number>('throttle.ttl', 60000),
          limit: configService.get<number>('throttle.limit', 100),
        },
      ],
    }),

    // ── Infrastructure ────────────────────────────────────────────
    PrismaModule,
    RedisModule,
    QueuesModule,

    // ── Providers ─────────────────────────────────────────────────
    EmailModule,
    StorageModule,
    PaymentModule,

    // ── Feature Modules ───────────────────────────────────────────
    AuditLogModule,
    AuthModule,
    CreatorProfilesModule,
    BrandProfilesModule,
    CampaignsModule,
    WalletModule,
    NotificationsModule,
    AnalyticsModule,
    AdminModule,
  ],
})
export class AppModule {}
