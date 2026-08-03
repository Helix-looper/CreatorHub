import { IsString, IsUrl, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubmitProofDto {
  @ApiProperty({ example: 'https://instagram.com/p/C123456789/' })
  @IsUrl()
  proofUrl: string;

  @ApiPropertyOptional({ example: 'Post was published at peak engagement hour.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  proofNote?: string;
}
