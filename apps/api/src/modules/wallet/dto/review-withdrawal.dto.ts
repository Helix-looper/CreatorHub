import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewWithdrawalDto {
  @ApiPropertyOptional({ example: 'Verified bank details. Payout approved.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
