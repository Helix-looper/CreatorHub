import {
  Injectable,
  Logger,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { EmailService } from '../../providers/email/email.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { QueryCampaignsDto } from './dto/query-campaigns.dto';
import { ApplyCampaignDto } from './dto/apply-campaign.dto';
import { SubmitProofDto } from './dto/submit-proof.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';
import {
  ResourceNotFoundException,
  InvalidStatusTransitionException,
  CampaignFullException,
} from '../../common/exceptions/business.exception';
import { paginate, getPrismaSkipTake } from '../../common/dto/pagination.dto';
import {
  CampaignStatus,
  ApplicationStatus,
  AuditAction,
  TransactionType,
  TransactionStatus,
  Prisma,
} from '@prisma/client';

@Injectable()
export class CampaignsService {
  private readonly logger = new Logger(CampaignsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
    private readonly emailService: EmailService,
  ) {}

  // ── Campaign CRUD ──────────────────────────────────────────────

  async create(brandId: string, dto: CreateCampaignDto) {
    const campaign = await this.prisma.campaign.create({
      data: {
        brandId,
        title: dto.title,
        description: dto.description,
        category: dto.category,
        platform: dto.platform,
        budget: dto.budget,
        rewardPerCreator: dto.rewardPerCreator,
        creatorsNeeded: dto.creatorsNeeded,
        requiredFollowers: dto.requiredFollowers,
        requiredEngagement: dto.requiredEngagement,
        deadline: new Date(dto.deadline),
        status: CampaignStatus.DRAFT,
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_CREATED,
      metadata: { campaignId: campaign.id, title: campaign.title },
    });

    return campaign;
  }

  async update(brandId: string, campaignId: string, dto: UpdateCampaignDto) {
    const campaign = await this.getCampaignOrThrow(campaignId);

    if (campaign.brandId !== brandId) {
      throw new ForbiddenException('You do not own this campaign');
    }

    if (campaign.status === CampaignStatus.COMPLETED || campaign.status === CampaignStatus.CLOSED) {
      throw new BadRequestException('Cannot update a closed or completed campaign');
    }

    const updated = await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description && { description: dto.description }),
        ...(dto.category && { category: dto.category }),
        ...(dto.platform && { platform: dto.platform }),
        ...(dto.budget !== undefined && { budget: dto.budget }),
        ...(dto.rewardPerCreator !== undefined && { rewardPerCreator: dto.rewardPerCreator }),
        ...(dto.creatorsNeeded !== undefined && { creatorsNeeded: dto.creatorsNeeded }),
        ...(dto.requiredFollowers !== undefined && { requiredFollowers: dto.requiredFollowers }),
        ...(dto.requiredEngagement !== undefined && { requiredEngagement: dto.requiredEngagement }),
        ...(dto.deadline && { deadline: new Date(dto.deadline) }),
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_UPDATED,
      metadata: { campaignId, updates: dto },
    });

    return updated;
  }

  async findOne(campaignId: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        brand: {
          select: {
            id: true,
            email: true,
            avatarUrl: true,
            brandProfile: true,
          },
        },
        _count: {
          select: { applications: true },
        },
      },
    });

    if (!campaign) {
      throw new ResourceNotFoundException('Campaign', campaignId);
    }

    return campaign;
  }

  async findAll(query: QueryCampaignsDto) {
    const {
      page = 1,
      limit = 20,
      search,
      category,
      platform,
      status,
      minReward,
      maxReward,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const { skip, take } = getPrismaSkipTake(page, limit);

    const where: Prisma.CampaignWhereInput = {
      ...(status && { status }),
      ...(category && { category: { equals: category, mode: 'insensitive' } }),
      ...(platform && { platform }),
      ...((minReward !== undefined || maxReward !== undefined) && {
        rewardPerCreator: {
          ...(minReward !== undefined && { gte: minReward }),
          ...(maxReward !== undefined && { lte: maxReward }),
        },
      }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderBy = { [sortBy]: sortOrder };

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          brand: {
            select: {
              id: true,
              brandProfile: {
                select: { companyName: true, logoUrl: true },
              },
            },
          },
          _count: {
            select: { applications: true },
          },
        },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async findByBrand(brandId: string, query: QueryCampaignsDto) {
    const { page = 1, limit = 20, search, status, sortBy = 'createdAt', sortOrder = 'desc' } = query;
    const { skip, take } = getPrismaSkipTake(page, limit);

    const where: Prisma.CampaignWhereInput = {
      brandId,
      ...(status && { status }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: { select: { applications: true } },
        },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  // ── Campaign Status Transitions ────────────────────────────────

  async publish(brandId: string, campaignId: string) {
    const campaign = await this.getCampaignOrThrow(campaignId);
    this.ensureOwnership(campaign, brandId);

    if (campaign.status !== CampaignStatus.DRAFT && campaign.status !== CampaignStatus.PAUSED) {
      throw new InvalidStatusTransitionException(campaign.status, CampaignStatus.PUBLISHED);
    }

    const updated = await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.PUBLISHED,
        publishedAt: campaign.publishedAt || new Date(),
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_PUBLISHED,
      metadata: { campaignId },
    });

    return updated;
  }

  async pause(brandId: string, campaignId: string) {
    const campaign = await this.getCampaignOrThrow(campaignId);
    this.ensureOwnership(campaign, brandId);

    if (campaign.status !== CampaignStatus.PUBLISHED) {
      throw new InvalidStatusTransitionException(campaign.status, CampaignStatus.PAUSED);
    }

    const updated = await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.PAUSED,
        pausedAt: new Date(),
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_PAUSED,
      metadata: { campaignId },
    });

    return updated;
  }

  async close(brandId: string, campaignId: string) {
    const campaign = await this.getCampaignOrThrow(campaignId);
    this.ensureOwnership(campaign, brandId);

    const updated = await this.prisma.campaign.update({
      where: { id: campaignId },
      data: {
        status: CampaignStatus.CLOSED,
        closedAt: new Date(),
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_CLOSED,
      metadata: { campaignId },
    });

    return updated;
  }

  async delete(brandId: string, campaignId: string) {
    const campaign = await this.getCampaignOrThrow(campaignId);
    this.ensureOwnership(campaign, brandId);

    if (campaign.status !== CampaignStatus.DRAFT) {
      throw new BadRequestException('Only draft campaigns can be deleted');
    }

    await this.prisma.campaign.delete({ where: { id: campaignId } });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.CAMPAIGN_DELETED,
      metadata: { campaignId },
    });

    return { message: 'Campaign deleted successfully' };
  }

  // ── Campaign Application Workflow ──────────────────────────────

  async apply(creatorId: string, campaignId: string, dto: ApplyCampaignDto) {
    const campaign = await this.getCampaignOrThrow(campaignId);

    if (campaign.status !== CampaignStatus.PUBLISHED) {
      throw new BadRequestException('Campaign is not accepting applications');
    }

    if (new Date() > campaign.deadline) {
      throw new BadRequestException('Campaign deadline has passed');
    }

    // Check creator eligibility requirements
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId: creatorId } });
    if (campaign.requiredFollowers && (profile?.followersCount || 0) < campaign.requiredFollowers) {
      throw new BadRequestException(`Requires at least ${campaign.requiredFollowers} followers`);
    }

    const existingApp = await this.prisma.campaignApplication.findUnique({
      where: { campaignId_creatorId: { campaignId, creatorId } },
    });

    if (existingApp) {
      throw new ConflictException('You have already applied to this campaign');
    }

    const application = await this.prisma.campaignApplication.create({
      data: {
        campaignId,
        creatorId,
        pitch: dto.pitch,
        status: ApplicationStatus.PENDING,
      },
    });

    await this.auditLogService.log({
      userId: creatorId,
      action: AuditAction.APPLICATION_SUBMITTED,
      metadata: { campaignId, applicationId: application.id },
    });

    return application;
  }

  async approveApplicant(brandId: string, applicationId: string, dto: ReviewApplicationDto) {
    const app = await this.getApplicationOrThrow(applicationId);
    this.ensureOwnership(app.campaign, brandId);

    if (app.campaign.creatorsApproved >= app.campaign.creatorsNeeded) {
      throw new CampaignFullException();
    }

    if (app.status !== ApplicationStatus.PENDING) {
      throw new InvalidStatusTransitionException(app.status, ApplicationStatus.APPROVED);
    }

    const [updatedApp] = await this.prisma.$transaction([
      this.prisma.campaignApplication.update({
        where: { id: applicationId },
        data: {
          status: ApplicationStatus.APPROVED,
          reviewNote: dto.note,
          reviewedAt: new Date(),
        },
      }),
      this.prisma.campaign.update({
        where: { id: app.campaignId },
        data: { creatorsApproved: { increment: 1 } },
      }),
    ]);

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.APPLICATION_APPROVED,
      metadata: { applicationId, creatorId: app.creatorId },
    });

    // Notify creator asynchronously
    this.emailService
      .sendCampaignStatusEmail({
        to: app.creator.email,
        creatorName: app.creator.email.split('@')[0],
        campaignTitle: app.campaign.title,
        status: 'approved',
        note: dto.note,
      })
      .catch((err) => this.logger.error('Failed sending status email', err));

    return updatedApp;
  }

  async rejectApplicant(brandId: string, applicationId: string, dto: ReviewApplicationDto) {
    const app = await this.getApplicationOrThrow(applicationId);
    this.ensureOwnership(app.campaign, brandId);

    if (app.status !== ApplicationStatus.PENDING) {
      throw new InvalidStatusTransitionException(app.status, ApplicationStatus.REJECTED);
    }

    const updatedApp = await this.prisma.campaignApplication.update({
      where: { id: applicationId },
      data: {
        status: ApplicationStatus.REJECTED,
        reviewNote: dto.note,
        reviewedAt: new Date(),
      },
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.APPLICATION_REJECTED,
      metadata: { applicationId, creatorId: app.creatorId },
    });

    return updatedApp;
  }

  async submitProof(creatorId: string, applicationId: string, dto: SubmitProofDto) {
    const app = await this.getApplicationOrThrow(applicationId);

    if (app.creatorId !== creatorId) {
      throw new ForbiddenException('You do not own this application');
    }

    if (app.status !== ApplicationStatus.APPROVED && app.status !== ApplicationStatus.PROOF_REJECTED) {
      throw new InvalidStatusTransitionException(app.status, ApplicationStatus.PROOF_SUBMITTED);
    }

    const updatedApp = await this.prisma.campaignApplication.update({
      where: { id: applicationId },
      data: {
        status: ApplicationStatus.PROOF_SUBMITTED,
        proofUrl: dto.proofUrl,
        proofNote: dto.proofNote,
        proofSubmittedAt: new Date(),
      },
    });

    await this.auditLogService.log({
      userId: creatorId,
      action: AuditAction.PROOF_SUBMITTED,
      metadata: { applicationId, proofUrl: dto.proofUrl },
    });

    return updatedApp;
  }

  async approveProofAndCreditWallet(brandId: string, applicationId: string, dto: ReviewApplicationDto) {
    const app = await this.getApplicationOrThrow(applicationId);
    this.ensureOwnership(app.campaign, brandId);

    if (app.status !== ApplicationStatus.PROOF_SUBMITTED) {
      throw new InvalidStatusTransitionException(app.status, ApplicationStatus.PROOF_APPROVED);
    }

    const reward = app.campaign.rewardPerCreator;

    // Atomic transaction: approve proof, mark completed, credit wallet, record transaction ledger
    const [updatedApp, wallet] = await this.prisma.$transaction(async (tx) => {
      const currentWallet = await tx.wallet.findUnique({
        where: { userId: app.creatorId },
      });

      if (!currentWallet) {
        throw new ResourceNotFoundException('Wallet for creator', app.creatorId);
      }

      const balanceBefore = currentWallet.balance;
      const balanceAfter = Number(balanceBefore) + Number(reward);

      const updatedWallet = await tx.wallet.update({
        where: { userId: app.creatorId },
        data: {
          balance: { increment: reward },
          totalEarned: { increment: reward },
        },
      });

      await tx.transaction.create({
        data: {
          walletId: currentWallet.id,
          type: TransactionType.CREDIT,
          status: TransactionStatus.COMPLETED,
          amount: reward,
          balanceBefore,
          balanceAfter,
          description: `Reward for completing "${app.campaign.title}"`,
          referenceId: app.id,
          referenceType: 'campaign_application',
        },
      });

      const updated = await tx.campaignApplication.update({
        where: { id: applicationId },
        data: {
          status: ApplicationStatus.COMPLETED,
          reviewNote: dto.note,
          reviewedAt: new Date(),
          creditsEarned: reward,
          creditedAt: new Date(),
        },
      });

      return [updated, updatedWallet];
    });

    await this.auditLogService.log({
      userId: brandId,
      action: AuditAction.PROOF_APPROVED,
      metadata: { applicationId, reward: reward.toString(), creatorId: app.creatorId },
    });

    this.emailService
      .sendEarningsCreditedEmail({
        to: app.creator.email,
        creatorName: app.creator.email.split('@')[0],
        amount: Number(reward),
        campaignTitle: app.campaign.title,
        newBalance: Number(wallet.balance),
      })
      .catch((err) => this.logger.error('Failed sending credited email', err));

    return updatedApp;
  }

  async getApplicationsForCampaign(brandId: string, campaignId: string) {
    const campaign = await this.getCampaignOrThrow(campaignId);
    this.ensureOwnership(campaign, brandId);

    return this.prisma.campaignApplication.findMany({
      where: { campaignId },
      include: {
        creator: {
          select: {
            id: true,
            email: true,
            avatarUrl: true,
            creatorProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMyApplications(creatorId: string) {
    return this.prisma.campaignApplication.findMany({
      where: { creatorId },
      include: {
        campaign: {
          include: {
            brand: {
              select: {
                brandProfile: { select: { companyName: true, logoUrl: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Helper Utilities ───────────────────────────────────────────

  private async getCampaignOrThrow(id: string) {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) throw new ResourceNotFoundException('Campaign', id);
    return campaign;
  }

  private async getApplicationOrThrow(id: string) {
    const app = await this.prisma.campaignApplication.findUnique({
      where: { id },
      include: { campaign: true, creator: true },
    });
    if (!app) throw new ResourceNotFoundException('Campaign Application', id);
    return app;
  }

  private ensureOwnership(campaign: { brandId: string }, userId: string) {
    if (campaign.brandId !== userId) {
      throw new ForbiddenException('You do not own this campaign');
    }
  }
}
