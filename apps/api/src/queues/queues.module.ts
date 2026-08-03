import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';

export const QUEUE_NAMES = {
  EMAIL: 'email',
  NOTIFICATION: 'notification',
  PAYMENT: 'payment',
  CAMPAIGN_EXPIRATION: 'campaign-expiration',
  ANALYTICS: 'analytics',
} as const;

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('redis.host', 'localhost'),
          port: configService.get<number>('redis.port', 6379),
          password: configService.get<string | undefined>('redis.password'),
        },
        defaultJobOptions: {
          removeOnComplete: 100,   // Keep last 100 completed jobs
          removeOnFail: 500,       // Keep last 500 failed jobs for inspection
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.EMAIL },
      { name: QUEUE_NAMES.NOTIFICATION },
      { name: QUEUE_NAMES.PAYMENT },
      { name: QUEUE_NAMES.CAMPAIGN_EXPIRATION },
      { name: QUEUE_NAMES.ANALYTICS },
    ),
  ],
  exports: [BullModule],
})
export class QueuesModule {}
