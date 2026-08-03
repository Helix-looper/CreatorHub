import {
  Injectable,
  Inject,
  Logger,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { EmailService } from '../../providers/email/email.service';
import { PAYMENT_PROVIDER } from '../../providers/payment/payment.module';
import type { IPaymentProvider } from '../../providers/payment/payment.interface';
import { RequestWithdrawalDto } from './dto/request-withdrawal.dto';
import { ReviewWithdrawalDto } from './dto/review-withdrawal.dto';
import { PaginationDto, paginate, getPrismaSkipTake } from '../../common/dto/pagination.dto';
import {
  ResourceNotFoundException,
  InsufficientBalanceException,
  InvalidStatusTransitionException,
} from '../../common/exceptions/business.exception';
import {
  WithdrawalStatus,
  TransactionType,
  TransactionStatus,
  AuditAction,
  Prisma,
} from '@prisma/client';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
    private readonly emailService: EmailService,
    @Inject(PAYMENT_PROVIDER) private readonly paymentProvider: IPaymentProvider,
  ) {}

  async getMyWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      throw new ResourceNotFoundException('Wallet', userId);
    }

    return wallet;
  }

  async getTransactions(userId: string, pagination: PaginationDto) {
    const wallet = await this.getMyWallet(userId);
    const { page = 1, limit = 20 } = pagination;
    const { skip, take } = getPrismaSkipTake(page, limit);

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { walletId: wallet.id },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.transaction.count({ where: { walletId: wallet.id } }),
    ]);

    return paginate(data, total, page, limit);
  }

  async requestWithdrawal(userId: string, dto: RequestWithdrawalDto) {
    const requestedAmount = Number(dto.amount);

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({
        where: { userId },
      });

      if (!wallet) {
        throw new ResourceNotFoundException('Wallet', userId);
      }

      if (Number(wallet.balance) < requestedAmount) {
        throw new InsufficientBalanceException();
      }

      // Move requested amount from balance to pendingBalance
      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { decrement: requestedAmount },
          pendingBalance: { increment: requestedAmount },
        },
      });

      const withdrawal = await tx.withdrawalRequest.create({
        data: {
          walletId: wallet.id,
          amount: requestedAmount,
          paymentMethod: dto.paymentMethod,
          paymentDetails: dto.paymentDetails as Prisma.InputJsonValue,
          status: WithdrawalStatus.PENDING,
        },
      });

      await this.auditLogService.log({
        userId,
        action: AuditAction.WITHDRAWAL_REQUESTED,
        metadata: { withdrawalId: withdrawal.id, amount: requestedAmount },
      });

      return withdrawal;
    });
  }

  async getMyWithdrawalRequests(userId: string) {
    const wallet = await this.getMyWallet(userId);
    return this.prisma.withdrawalRequest.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Admin Withdrawal Management ───────────────────────────────

  async getAllWithdrawalsForAdmin(pagination: PaginationDto, status?: WithdrawalStatus) {
    const { page = 1, limit = 20 } = pagination;
    const { skip, take } = getPrismaSkipTake(page, limit);

    const where = status ? { status } : {};

    const [data, total] = await Promise.all([
      this.prisma.withdrawalRequest.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          wallet: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  creatorProfile: { select: { displayName: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.withdrawalRequest.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async approveWithdrawal(adminId: string, withdrawalId: string, dto: ReviewWithdrawalDto) {
    const withdrawal = await this.prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
      include: { wallet: { include: { user: true } } },
    });

    if (!withdrawal) {
      throw new ResourceNotFoundException('Withdrawal Request', withdrawalId);
    }

    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      throw new InvalidStatusTransitionException(withdrawal.status, WithdrawalStatus.APPROVED);
    }

    const amount = Number(withdrawal.amount);

    // 1. Dispatch payment through swappable PaymentProvider
    const payoutResult = await this.paymentProvider.processPayout({
      amount,
      currency: 'usd',
      recipientDetails: withdrawal.paymentDetails as Record<string, any>,
      withdrawalRequestId: withdrawal.id,
    });

    if (!payoutResult.success) {
      throw new BadRequestException(`Payment payout failed: ${payoutResult.message}`);
    }

    // 2. Perform DB updates in transaction
    const updated = await this.prisma.$transaction(async (tx) => {
      const balanceBefore = withdrawal.wallet.balance;
      const balanceAfter = Number(balanceBefore);

      await tx.wallet.update({
        where: { id: withdrawal.walletId },
        data: {
          pendingBalance: { decrement: amount },
          totalWithdrawn: { increment: amount },
        },
      });

      await tx.transaction.create({
        data: {
          walletId: withdrawal.walletId,
          type: TransactionType.WITHDRAWAL,
          status: TransactionStatus.COMPLETED,
          amount,
          balanceBefore,
          balanceAfter,
          description: `Withdrawal via ${withdrawal.paymentMethod}`,
          referenceId: withdrawal.id,
          referenceType: 'withdrawal_request',
        },
      });

      return tx.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: WithdrawalStatus.PAID,
          reviewedBy: adminId,
          reviewNote: dto.note,
          reviewedAt: new Date(),
          processedAt: new Date(),
          externalTxnId: payoutResult.externalTransactionId,
        },
      });
    });

    await this.auditLogService.log({
      userId: adminId,
      action: AuditAction.WITHDRAWAL_APPROVED,
      metadata: { withdrawalId, amount, externalTxnId: payoutResult.externalTransactionId },
    });

    this.emailService
      .sendWithdrawalStatusEmail({
        to: withdrawal.wallet.user.email,
        creatorName: withdrawal.wallet.user.email.split('@')[0],
        amount,
        status: 'paid',
        note: dto.note,
      })
      .catch((err) => this.logger.error('Failed sending withdrawal email', err));

    return updated;
  }

  async rejectWithdrawal(adminId: string, withdrawalId: string, dto: ReviewWithdrawalDto) {
    const withdrawal = await this.prisma.withdrawalRequest.findUnique({
      where: { id: withdrawalId },
      include: { wallet: { include: { user: true } } },
    });

    if (!withdrawal) {
      throw new ResourceNotFoundException('Withdrawal Request', withdrawalId);
    }

    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      throw new InvalidStatusTransitionException(withdrawal.status, WithdrawalStatus.REJECTED);
    }

    const amount = Number(withdrawal.amount);

    // Return pending balance back to available balance
    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.wallet.update({
        where: { id: withdrawal.walletId },
        data: {
          pendingBalance: { decrement: amount },
          balance: { increment: amount },
        },
      });

      return tx.withdrawalRequest.update({
        where: { id: withdrawalId },
        data: {
          status: WithdrawalStatus.REJECTED,
          reviewedBy: adminId,
          reviewNote: dto.note,
          reviewedAt: new Date(),
        },
      });
    });

    await this.auditLogService.log({
      userId: adminId,
      action: AuditAction.WITHDRAWAL_REJECTED,
      metadata: { withdrawalId, amount },
    });

    this.emailService
      .sendWithdrawalStatusEmail({
        to: withdrawal.wallet.user.email,
        creatorName: withdrawal.wallet.user.email.split('@')[0],
        amount,
        status: 'rejected',
        note: dto.note,
      })
      .catch((err) => this.logger.error('Failed sending withdrawal rejection email', err));

    return updated;
  }
}
