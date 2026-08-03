import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateCreatorProfileDto } from './dto/update-creator-profile.dto';
import { QueryCreatorsDto } from './dto/query-creators.dto';
import { ResourceNotFoundException } from '../../common/exceptions/business.exception';
import { paginate, getPrismaSkipTake } from '../../common/dto/pagination.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class CreatorProfilesService {
  private readonly logger = new Logger(CreatorProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            role: true,
            status: true,
            avatarUrl: true,
            createdAt: true,
          },
        },
      },
    });

    if (!profile) {
      throw new ResourceNotFoundException('Creator Profile');
    }

    return {
      ...profile,
      completenessScore: this.calculateCompleteness(profile),
    };
  }

  async updateMyProfile(userId: string, dto: UpdateCreatorProfileDto) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new ResourceNotFoundException('Creator Profile');
    }

    const updated = await this.prisma.creatorProfile.update({
      where: { userId },
      data: {
        ...(dto.displayName && { displayName: dto.displayName }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.categories && { categories: dto.categories }),
        ...(dto.instagramUsername !== undefined && { instagramUsername: dto.instagramUsername }),
        ...(dto.followersCount !== undefined && { followersCount: dto.followersCount }),
        ...(dto.engagementRate !== undefined && { engagementRate: dto.engagementRate }),
        ...(dto.portfolioUrl !== undefined && { portfolioUrl: dto.portfolioUrl }),
        ...(dto.websiteUrl !== undefined && { websiteUrl: dto.websiteUrl }),
        ...(dto.twitterUrl !== undefined && { twitterUrl: dto.twitterUrl }),
        ...(dto.youtubeUrl !== undefined && { youtubeUrl: dto.youtubeUrl }),
        ...(dto.tiktokUrl !== undefined && { tiktokUrl: dto.tiktokUrl }),
        ...(dto.linkedinUrl !== undefined && { linkedinUrl: dto.linkedinUrl }),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    return {
      ...updated,
      completenessScore: this.calculateCompleteness(updated),
    };
  }

  async updateAvatar(userId: string, avatarUrl: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
    });
    return { avatarUrl };
  }

  async findAll(query: QueryCreatorsDto) {
    const {
      page = 1,
      limit = 20,
      search,
      categories,
      minFollowers,
      maxFollowers,
      minEngagement,
      sortBy = 'followersCount',
      sortOrder = 'desc',
      isVerified,
    } = query;

    const { skip, take } = getPrismaSkipTake(page, limit);

    const where: Prisma.CreatorProfileWhereInput = {
      ...(isVerified !== undefined && { isVerified }),
      ...(categories && categories.length > 0 && { categories: { hasSome: categories } }),
      ...((minFollowers !== undefined || maxFollowers !== undefined) && {
        followersCount: {
          ...(minFollowers !== undefined && { gte: minFollowers }),
          ...(maxFollowers !== undefined && { lte: maxFollowers }),
        },
      }),
      ...(minEngagement !== undefined && {
        engagementRate: { gte: minEngagement },
      }),
      ...(search && {
        OR: [
          { displayName: { contains: search, mode: 'insensitive' } },
          { bio: { contains: search, mode: 'insensitive' } },
          { instagramUsername: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const orderBy: Prisma.CreatorProfileOrderByWithRelationInput = {
      [sortBy]: sortOrder,
    };

    const [data, total] = await Promise.all([
      this.prisma.creatorProfile.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              avatarUrl: true,
            },
          },
        },
      }),
      this.prisma.creatorProfile.count({ where }),
    ]);

    const formatted = data.map((profile) => ({
      ...profile,
      completenessScore: this.calculateCompleteness(profile),
    }));

    return paginate(formatted, total, page, limit);
  }

  private calculateCompleteness(profile: any): number {
    const fields = [
      profile.displayName,
      profile.bio,
      profile.categories?.length > 0,
      profile.instagramUsername,
      profile.followersCount != null,
      profile.engagementRate != null,
      profile.portfolioUrl || profile.websiteUrl,
      profile.user?.avatarUrl,
    ];

    const completed = fields.filter(Boolean).length;
    return Math.round((completed / fields.length) * 100);
  }
}
