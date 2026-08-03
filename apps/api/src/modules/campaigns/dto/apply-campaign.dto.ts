import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ApplyCampaignDto {
  @ApiPropertyOptional({ example: 'I would love to participate! Here is why I am a great fit...' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  pitch?: string;
}
