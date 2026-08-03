import { Injectable, Inject, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { REDIS_CLIENT } from '../../redis/redis.module';
import type { Redis } from 'ioredis';
import { CampaignStatus, ApplicationStatus, TransactionType, UserRole } from '@prisma/client';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private readonly CACHE_TTL_SECONDS = 300; // 5 minute Redis cache

  constructor(
    private readonly prisma: PrismaService,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  // ── Brand Analytics ────────────────────────────────────────────

  async getBrandAnalytics(brandId: string) {
    const cacheKey = `analytics:brand:${brandId}`;
    const cached = await this.getFromCache(cacheKey);
    if (cached) return cached;

    const [campaigns, applications] = await Promise.all([
      this.prisma.campaign.findMany({
        where: { brandId },
        select: {
          id: true,
          status: true,
          budget: true,
          rewardPerCreator: true,
          creatorsNeeded: true,
          creatorsApproved: true,
          platform: true,
          createdAt: true,
        },
      }),
      this.prisma.campaignApplication.findMany({
        where: { campaign: { brandId } },
        select: { id: true, status: true },
      }),
    ]);

    const activeCampaigns = campaigns.filter(c => c.status === CampaignStatus.PUBLISHED).length;
    const completedCampaigns = campaigns.filter(c => c.status === CampaignStatus.COMPLETED || c.status === CampaignStatus.CLOSED).length;

    const totalApplications = applications.length;
    const approvedApplications = applications.filter(a => a.status === ApplicationStatus.APPROVED || a.status === ApplicationStatus.COMPLETED).length;
    const approvalRate = totalApplications > 0 ? Number(((approvedApplications / totalApplications) * 100).toFixed(1)) : 0;

    const totalBudget = campaigns.reduce((acc, c) => acc + Number(c.budget), 0);
    const spentBudget = campaigns.reduce((acc, c) => acc + (Number(c.rewardPerCreator) * c.creatorsApproved), 0);

    const platformBreakdown = campaigns.reduce((acc, c) => {
      acc[c.platform] = (acc[c.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const result = {
      summary: {
        totalCampaigns: campaigns.length,
        activeCampaigns,
        completedCampaigns,
        totalApplications,
        approvedApplications,
        approvalRate,
        totalBudget,
        spentBudget,
        remainingBudget: totalBudget - spentBudget,
      },
      platformBreakdown,
    };

    await this.setCache(cacheKey, result);
    return result;
  }

  // ── Creator Analytics ──────────────────────────────────────────

  async getCreatorAnalytics(creatorId: string) {
    const cacheKey = `analytics:creator:${creatorId}`;
    const cached = await this.getFromCache(cacheKey);
    if (cached) return cached;

    const [wallet, applications, transactions] = await Promise.all([
      this.prisma.wallet.findUnique({ where: { userId: creatorId } }),
      this.prisma.campaignApplication.findMany({
        where: { creatorId },
        select: { id: true, status: true, creditsEarned: true, createdAt: true },
      }),
      this.prisma.transaction.findMany({
        where: { wallet: { userId: creatorId }, type: TransactionType.CREDIT },
        orderBy: { createdAt: 'asc' },
        select: { amount: true, createdAt: true },
      }),
    ]);

    const totalApplications = applications.length;
    const completedApplications = applications.filter(a => a.status === ApplicationStatus.COMPLETED).length;
    const successRate = totalApplications > 0 ? Number(((completedApplications / totalApplications) * 100).toFixed(1)) : 0;

    // Monthly earnings chart data
    const monthlyEarningsMap = new Map<string, number>();
    transactions.forEach(t => {
      const monthYear = `${t.createdAt.getFullYear()}-${String(t.createdAt.getMonth() + 1).padStart(2, '0')}`;
      const current = monthlyEarningsMap.get(monthYear) || 0;
      monthlyEarningsMap.set(monthYear, current + Number(t.amount));
    });

    const monthlyEarnings = Array.from(monthlyEarningsMap.entries()).map(([month, amount]) => ({
      month,
      amount,
    }));

    const result = {
      summary: {
        balance: Number(wallet?.balance || 0),
        pendingBalance: Number(wallet?.pendingBalance || 0),
        totalEarned: Number(wallet?.totalEarned || 0),
        totalWithdrawn: Number(wallet?.totalWithdrawn || 0),
        totalApplications,
        completedApplications,
        successRate,
      },
      monthlyEarnings,
    };

    await this.setCache(cacheKey, result);
    return result;
  }

  // ── Admin Platform Analytics ───────────────────────────────────

  async getAdminAnalytics() {
    const cacheKey = `analytics:admin:global`;
    const cached = await this.getFromCache(cacheKey);
    if (cached) return cached;

    const [
      totalUsers,
      totalCreators,
      totalBrands,
      totalCampaigns,
      activeCampaigns,
      walletsAggregate,
      topCreators,
      topBrands,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: UserRole.CREATOR } }),
      this.prisma.user.count({ where: { role: UserRole.BRAND } }),
      this.prisma.campaign.count(),
      this.prisma.campaign.count({ where: { status: CampaignStatus.PUBLISHED } }),
      this.prisma.wallet.aggregate({
        _sum: {
          totalEarned: true,
          totalWithdrawn: true,
        },
      }),
      this.prisma.creatorProfile.findMany({
        take: 5,
        orderBy: { followersCount: 'desc' },
        select: { displayName: true, followersCount: true, engagementRate: true, user: { select: { email: true } } },
      }),
      this.prisma.brandProfile.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { companyName: true, industry: true, user: { select: { email: true } } },
      }),
    ]);

    const result = {
      users: {
        total: totalUsers,
        creators: totalCreators,
        brands: totalBrands,
      },
      campaigns: {
        total: totalCampaigns,
        active: activeCampaigns,
      },
      financials: {
        totalVolume: Number(walletsAggregate._sum.totalEarned || 0),
        totalWithdrawn: Number(walletsAggregate._sum.totalWithdrawn || 0),
      },
      topCreators,
      topBrands,
    };

    await this.setCache(cacheKey, result);
    return result;
  }

  // ── Helper Cache Methods ───────────────────────────────────────

  private async getFromCache(key: string): Promise<any | null> {
    try {
      const data = await this.redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private async setCache(key: string, data: any): Promise<void> {
    try {
      await this.redis.set(key, JSON.stringify(data), 'EX', this.CACHE_TTL_SECONDS);
    } catch (err: any) {
      this.logger.warn(`Failed setting Redis cache key ${key}: ${err.message}`);
    }
  }
}
