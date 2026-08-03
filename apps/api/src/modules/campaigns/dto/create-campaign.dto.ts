import {
  IsString,
  IsNumber,
  IsInt,
  IsEnum,
  IsOptional,
  IsDateString,
  Min,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CampaignPlatform } from '@prisma/client';

export class CreateCampaignDto {
  @ApiProperty({ example: 'Summer Launch Influencer Campaign' })
  @IsString()
  @MaxLength(150)
  title: string;

  @ApiProperty({ example: 'Promote our new organic beverage line on Instagram.' })
  @IsString()
  @MaxLength(3000)
  description: string;

  @ApiProperty({ example: 'lifestyle' })
  @IsString()
  category: string;

  @ApiProperty({ enum: CampaignPlatform, default: CampaignPlatform.INSTAGRAM })
  @IsEnum(CampaignPlatform)
  platform: CampaignPlatform;

  @ApiProperty({ example: 5000.0 })
  @Type(() => Number)
  @IsNumber()
  @Min(10)
  budget: number;

  @ApiProperty({ example: 250.0 })
  @Type(() => Number)
  @IsNumber()
  @Min(5)
  rewardPerCreator: number;

  @ApiProperty({ example: 20 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  creatorsNeeded: number;

  @ApiPropertyOptional({ example: 5000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  requiredFollowers?: number;

  @ApiPropertyOptional({ example: 2.5 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  requiredEngagement?: number;

  @ApiProperty({ example: '2026-12-31T23:59:59Z' })
  @IsDateString()
  deadline: string;
}
