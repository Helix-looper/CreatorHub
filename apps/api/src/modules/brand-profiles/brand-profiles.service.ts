import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateBrandProfileDto } from './dto/update-brand-profile.dto';
import { ResourceNotFoundException } from '../../common/exceptions/business.exception';

@Injectable()
export class BrandProfilesService {
  private readonly logger = new Logger(BrandProfilesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string) {
    const profile = await this.prisma.brandProfile.findUnique({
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
      throw new ResourceNotFoundException('Brand Profile');
    }

    return profile;
  }

  async updateMyProfile(userId: string, dto: UpdateBrandProfileDto) {
    const profile = await this.prisma.brandProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new ResourceNotFoundException('Brand Profile');
    }

    return this.prisma.brandProfile.update({
      where: { userId },
      data: {
        ...(dto.companyName && { companyName: dto.companyName }),
        ...(dto.industry !== undefined && { industry: dto.industry }),
        ...(dto.website !== undefined && { website: dto.website }),
        ...(dto.description !== undefined && { description: dto.description }),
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
  }

  async updateLogo(userId: string, logoUrl: string) {
    await this.prisma.brandProfile.update({
      where: { userId },
      data: { logoUrl },
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: logoUrl },
    });

    return { logoUrl };
  }
}
