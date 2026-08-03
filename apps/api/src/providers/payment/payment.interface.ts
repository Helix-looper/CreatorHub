export interface TransferPayoutParams {
  amount: number;
  currency: string;
  recipientDetails: Record<string, any>;
  withdrawalRequestId: string;
}

export interface PayoutResult {
  success: boolean;
  externalTransactionId: string;
  message?: string;
  metadata?: Record<string, any>;
}

export interface IPaymentProvider {
  processPayout(params: TransferPayoutParams): Promise<PayoutResult>;
}
