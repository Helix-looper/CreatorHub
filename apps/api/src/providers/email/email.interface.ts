import { UserRole } from '@prisma/client';

export interface SendWelcomeEmailParams {
  to: string;
  verificationToken: string;
  role: UserRole;
}

export interface SendVerificationEmailParams {
  to: string;
  verificationToken: string;
}

export interface SendPasswordResetEmailParams {
  to: string;
  resetToken: string;
}

export interface SendCampaignStatusEmailParams {
  to: string;
  creatorName: string;
  campaignTitle: string;
  status: 'approved' | 'rejected';
  note?: string;
}

export interface SendEarningsCreditedEmailParams {
  to: string;
  creatorName: string;
  amount: number;
  campaignTitle: string;
  newBalance: number;
}

export interface SendWithdrawalStatusEmailParams {
  to: string;
  creatorName: string;
  amount: number;
  status: 'approved' | 'rejected' | 'paid';
  note?: string;
}

export interface IEmailService {
  sendWelcomeEmail(params: SendWelcomeEmailParams): Promise<void>;
  sendVerificationEmail(params: SendVerificationEmailParams): Promise<void>;
  sendPasswordResetEmail(params: SendPasswordResetEmailParams): Promise<void>;
  sendCampaignStatusEmail(params: SendCampaignStatusEmailParams): Promise<void>;
  sendEarningsCreditedEmail(params: SendEarningsCreditedEmailParams): Promise<void>;
  sendWithdrawalStatusEmail(params: SendWithdrawalStatusEmailParams): Promise<void>;
}
