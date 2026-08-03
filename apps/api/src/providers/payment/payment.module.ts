import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StripePaymentProvider } from './stripe.provider';

export const PAYMENT_PROVIDER = 'PAYMENT_PROVIDER';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: PAYMENT_PROVIDER,
      useClass: StripePaymentProvider,
    },
  ],
  exports: [PAYMENT_PROVIDER],
})
export class PaymentModule {}
