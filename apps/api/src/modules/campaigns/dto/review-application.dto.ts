import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReviewApplicationDto {
  @ApiPropertyOptional({ example: 'Your profile matches our target audience perfectly.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
