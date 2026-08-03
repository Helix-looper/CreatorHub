import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import {
  IEmailService,
  SendWelcomeEmailParams,
  SendVerificationEmailParams,
  SendPasswordResetEmailParams,
  SendCampaignStatusEmailParams,
  SendEarningsCreditedEmailParams,
  SendWithdrawalStatusEmailParams,
} from './email.interface';

/**
 * EmailService wraps Resend API.
 *
 * In development (RESEND_API_KEY not set), emails are logged to console only.
 * In production, real emails are sent via Resend.
 *
 * Architecture: This class implements IEmailService. If you need to switch to
 * SendGrid/SES/Postmark, create a new class implementing IEmailService and
 * swap the provider in EmailModule.
 */
@Injectable()
export class EmailService implements IEmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly frontendUrl: string;
  private resend: Resend | null = null;

  constructor(private readonly configService: ConfigService) {
    this.fromEmail = configService.get<string>('email.fromEmail', 'noreply@creatorhub.io');
    this.fromName = configService.get<string>('email.fromName', 'CreatorHub');
    this.frontendUrl = configService.get<string>('app.frontendUrl', 'http://localhost:3000');
  }

  private getResend(): Resend | null {
    if (this.resend) return this.resend;
    const apiKey = this.configService.get<string>('email.resendApiKey');
    if (!apiKey || apiKey.startsWith('re_your')) {
      return null;
    }
    this.resend = new Resend(apiKey);
    return this.resend;
  }

  private async send(to: string, subject: string, html: string): Promise<void> {
    const resend = this.getResend();

    if (!resend) {
      // Dev mode — log to console
      this.logger.debug(
        `[EMAIL DEV] To: ${to} | Subject: ${subject}\nPreview URL: check console`,
      );
      return;
    }

    const { error } = await resend.emails.send({
      from: `${this.fromName} <${this.fromEmail}>`,
      to,
      subject,
      html,
    });

    if (error) {
      throw new Error(`Resend error: ${error.message}`);
    }
  }

  async sendWelcomeEmail(params: SendWelcomeEmailParams): Promise<void> {
    const verifyUrl = `${this.frontendUrl}/auth/verify-email?token=${params.verificationToken}`;

    await this.send(
      params.to,
      'Welcome to CreatorHub — Verify your email',
      this.welcomeTemplate(verifyUrl, params.role),
    );
  }

  async sendVerificationEmail(params: SendVerificationEmailParams): Promise<void> {
    const verifyUrl = `${this.frontendUrl}/auth/verify-email?token=${params.verificationToken}`;

    await this.send(
      params.to,
      'Verify your CreatorHub email',
      this.verificationTemplate(verifyUrl),
    );
  }

  async sendPasswordResetEmail(params: SendPasswordResetEmailParams): Promise<void> {
    const resetUrl = `${this.frontendUrl}/auth/reset-password?token=${params.resetToken}`;

    await this.send(
      params.to,
      'Reset your CreatorHub password',
      this.passwordResetTemplate(resetUrl),
    );
  }

  async sendCampaignStatusEmail(params: SendCampaignStatusEmailParams): Promise<void> {
    const subject =
      params.status === 'approved'
        ? `✅ Your application for "${params.campaignTitle}" was approved!`
        : `Application update for "${params.campaignTitle}"`;

    await this.send(params.to, subject, this.campaignStatusTemplate(params));
  }

  async sendEarningsCreditedEmail(params: SendEarningsCreditedEmailParams): Promise<void> {
    await this.send(
      params.to,
      `💰 $${params.amount.toFixed(2)} credited to your CreatorHub wallet`,
      this.earningsCreditedTemplate(params),
    );
  }

  async sendWithdrawalStatusEmail(params: SendWithdrawalStatusEmailParams): Promise<void> {
    const subject =
      params.status === 'paid'
        ? '✅ Your withdrawal has been processed'
        : params.status === 'approved'
          ? '✅ Your withdrawal request was approved'
          : 'Update on your withdrawal request';

    await this.send(params.to, subject, this.withdrawalStatusTemplate(params));
  }

  // ── Email Templates ────────────────────────────────────────────

  private baseTemplate(content: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px;">
      <h1 style="margin:0;color:#fff;font-size:24px;font-weight:700;letter-spacing:-0.5px;">
        CreatorHub
      </h1>
      <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">
        Influencer Marketing Platform
      </p>
    </div>
    <!-- Content -->
    <div style="padding:40px;">
      ${content}
    </div>
    <!-- Footer -->
    <div style="padding:24px 40px;background:#f9fafb;border-top:1px solid #e5e7eb;">
      <p style="margin:0;color:#9ca3af;font-size:12px;text-align:center;">
        © 2026 CreatorHub. You're receiving this because you have an account with us.<br>
        If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  </div>
</body>
</html>`;
  }

  private welcomeTemplate(verifyUrl: string, role: string): string {
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">Welcome to CreatorHub! 🎉</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Your ${role.toLowerCase()} account has been created. 
        Please verify your email to start using the platform.
      </p>
      <a href="${verifyUrl}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        Verify Email Address
      </a>
      <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;">
        This link expires in 24 hours. If the button doesn't work, copy this URL:<br>
        <a href="${verifyUrl}" style="color:#6366f1;word-break:break-all;">${verifyUrl}</a>
      </p>
    `);
  }

  private verificationTemplate(verifyUrl: string): string {
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">Verify your email</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Click the button below to verify your email address.
      </p>
      <a href="${verifyUrl}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        Verify Email
      </a>
      <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;">Link expires in 24 hours.</p>
    `);
  }

  private passwordResetTemplate(resetUrl: string): string {
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">Reset your password</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Someone requested a password reset for your account. 
        If this was you, click the button below. This link expires in 1 hour.
      </p>
      <a href="${resetUrl}" style="display:inline-block;background:#ef4444;color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        Reset Password
      </a>
      <p style="margin:24px 0 0;color:#9ca3af;font-size:13px;">
        If you didn't request this, your password hasn't been changed and you can ignore this email.
      </p>
    `);
  }

  private campaignStatusTemplate(params: SendCampaignStatusEmailParams): string {
    const isApproved = params.status === 'approved';
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">
        ${isApproved ? '✅ Application Approved!' : '📋 Application Update'}
      </h2>
      <p style="margin:0 0 16px;color:#6b7280;font-size:15px;line-height:1.6;">
        Hi ${params.creatorName},
      </p>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Your application for <strong style="color:#111827;">"${params.campaignTitle}"</strong> has been 
        <strong style="color:${isApproved ? '#10b981' : '#ef4444'};">${params.status}</strong>.
        ${params.note ? `<br><br>Note: ${params.note}` : ''}
      </p>
      <a href="${this.frontendUrl}/creator/applications" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        View Applications
      </a>
    `);
  }

  private earningsCreditedTemplate(params: SendEarningsCreditedEmailParams): string {
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">💰 Earnings Credited!</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Hi ${params.creatorName}, great news! You've earned:
      </p>
      <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
        <p style="margin:0;color:#15803d;font-size:36px;font-weight:700;">$${params.amount.toFixed(2)}</p>
        <p style="margin:4px 0 0;color:#16a34a;font-size:14px;">for "${params.campaignTitle}"</p>
      </div>
      <p style="margin:0 0 24px;color:#6b7280;font-size:14px;">
        Your new wallet balance: <strong style="color:#111827;">$${params.newBalance.toFixed(2)}</strong>
      </p>
      <a href="${this.frontendUrl}/creator/wallet" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        View Wallet
      </a>
    `);
  }

  private withdrawalStatusTemplate(params: SendWithdrawalStatusEmailParams): string {
    const statusColor = params.status === 'paid' || params.status === 'approved' ? '#10b981' : '#ef4444';
    return this.baseTemplate(`
      <h2 style="margin:0 0 8px;color:#111827;font-size:22px;">Withdrawal Update</h2>
      <p style="margin:0 0 24px;color:#6b7280;font-size:15px;line-height:1.6;">
        Hi ${params.creatorName}, your withdrawal of <strong>$${params.amount.toFixed(2)}</strong> 
        has been <strong style="color:${statusColor};">${params.status}</strong>.
        ${params.note ? `<br><br>Note: ${params.note}` : ''}
      </p>
      <a href="${this.frontendUrl}/creator/wallet" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;">
        View Wallet
      </a>
    `);
  }
}
