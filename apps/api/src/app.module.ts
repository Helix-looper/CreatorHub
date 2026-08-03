import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { allConfigs } from './config/configuration';
import { validateEnv } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { QueuesModule } from './queues/queues.module';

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

    // ── Feature Modules ───────────────────────────────────────────
    // These will be added as each milestone is implemented
  ],
})
export class AppModule {}
