import {
  IsString,
  IsOptional,
  IsArray,
  IsUrl,
  IsInt,
  Min,
  Max,
  IsNumber,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateCreatorProfileDto {
  @ApiPropertyOptional({ example: 'Jane Doe', maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  displayName?: string;

  @ApiPropertyOptional({ example: 'Lifestyle & tech creator based in NYC.', maxLength: 1000 })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  bio?: string;

  @ApiPropertyOptional({
    example: ['technology', 'lifestyle'],
    description: 'Array of content categories',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({ example: 'jane_creates' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  instagramUsername?: string;

  @ApiPropertyOptional({ example: 85000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  followersCount?: number;

  @ApiPropertyOptional({ example: 4.2, minimum: 0, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(100)
  engagementRate?: number;

  @ApiPropertyOptional({ example: 'https://portfolio.example.com' })
  @IsOptional()
  @IsUrl()
  portfolioUrl?: string;

  @ApiPropertyOptional({ example: 'https://mywebsite.com' })
  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @ApiPropertyOptional({ example: 'https://twitter.com/jane' })
  @IsOptional()
  @IsUrl()
  twitterUrl?: string;

  @ApiPropertyOptional({ example: 'https://youtube.com/@jane' })
  @IsOptional()
  @IsUrl()
  youtubeUrl?: string;

  @ApiPropertyOptional({ example: 'https://tiktok.com/@jane' })
  @IsOptional()
  @IsUrl()
  tiktokUrl?: string;

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/jane' })
  @IsOptional()
  @IsUrl()
  linkedinUrl?: string;
}
