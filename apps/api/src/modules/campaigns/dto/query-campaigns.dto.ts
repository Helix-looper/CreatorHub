import { IsOptional, IsString, IsEnum, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';
import { CampaignPlatform, CampaignStatus } from '@prisma/client';

export class QueryCampaignsDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'organic' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 'lifestyle' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ enum: CampaignPlatform })
  @IsOptional()
  @IsEnum(CampaignPlatform)
  platform?: CampaignPlatform;

  @ApiPropertyOptional({ enum: CampaignStatus })
  @IsOptional()
  @IsEnum(CampaignStatus)
  status?: CampaignStatus;

  @ApiPropertyOptional({ example: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minReward?: number;

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxReward?: number;

  @ApiPropertyOptional({ enum: ['createdAt', 'budget', 'deadline', 'rewardPerCreator'], default: 'createdAt' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}
