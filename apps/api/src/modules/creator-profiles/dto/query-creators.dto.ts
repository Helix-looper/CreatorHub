import {
  IsOptional,
  IsString,
  IsArray,
  IsInt,
  Min,
  IsNumber,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export enum CreatorSortBy {
  FOLLOWERS = 'followersCount',
  ENGAGEMENT = 'engagementRate',
  CREATED_AT = 'createdAt',
}

export class QueryCreatorsDto extends PaginationDto {
  @ApiPropertyOptional({ example: 'jane' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    example: ['technology', 'lifestyle'],
    description: 'Filter by one or more categories',
    isArray: true,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minFollowers?: number;

  @ApiPropertyOptional({ example: 1000000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxFollowers?: number;

  @ApiPropertyOptional({ example: 2.0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minEngagement?: number;

  @ApiPropertyOptional({
    enum: CreatorSortBy,
    default: CreatorSortBy.FOLLOWERS,
  })
  @IsOptional()
  @IsEnum(CreatorSortBy)
  sortBy?: CreatorSortBy = CreatorSortBy.FOLLOWERS;

  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({ description: 'Filter only verified creators' })
  @IsOptional()
  @Type(() => Boolean)
  isVerified?: boolean;
}
