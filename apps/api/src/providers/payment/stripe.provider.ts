import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IPaymentProvider, TransferPayoutParams, PayoutResult } from './payment.interface';

@Injectable()
export class StripePaymentProvider implements IPaymentProvider {
  private readonly logger = new Logger(StripePaymentProvider.name);
  private stripe: any = null;

  constructor(private readonly configService: ConfigService) {
    const secretKey = this.configService.get<string>('stripe.secretKey');
    if (secretKey && !secretKey.startsWith('sk_test_your')) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Stripe = require('stripe');
      this.stripe = new Stripe(secretKey, { apiVersion: '2023-10-16' });
    }
  }

  async processPayout(params: TransferPayoutParams): Promise<PayoutResult> {
    if (!this.stripe) {
      this.logger.debug(`[Stripe TEST MOCK Payout] Transferring $${params.amount} for request ${params.withdrawalRequestId}`);
      return {
        success: true,
        externalTransactionId: `str_txn_mock_${Date.now()}`,
        message: 'Mock payout processed successfully',
      };
    }

    try {
      const transfer = await this.stripe.transfers.create({
        amount: Math.round(params.amount * 100), // in cents
        currency: params.currency || 'usd',
        destination: params.recipientDetails.stripeAccountId || 'acct_mock',
        description: `Payout for withdrawal request ${params.withdrawalRequestId}`,
      });

      return {
        success: true,
        externalTransactionId: transfer.id,
        metadata: { transfer },
      };
    } catch (err: any) {
      this.logger.error(`Stripe payout failed: ${err.message}`, err.stack);
      return {
        success: false,
        externalTransactionId: '',
        message: err.message,
      };
    }
  }
}
