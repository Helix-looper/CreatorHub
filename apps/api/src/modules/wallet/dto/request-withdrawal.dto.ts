import { IsNumber, Min, IsString, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestWithdrawalDto {
  @ApiProperty({ example: 150.0 })
  @IsNumber()
  @Min(10)
  amount: number;

  @ApiProperty({ example: 'bank_transfer', description: 'bank_transfer | upi | paypal' })
  @IsString()
  paymentMethod: string;

  @ApiProperty({
    example: { accountNumber: '1234567890', routingNumber: '987654321', accountName: 'Jane Doe' },
  })
  @IsObject()
  paymentDetails: Record<string, any>;
}
