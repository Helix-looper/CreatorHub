import { Module } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletController } from './wallet.controller';
import { PaymentModule } from '../../providers/payment/payment.module';
import { AuditLogModule } from '../audit-logs/audit-log.module';

@Module({
  imports: [PaymentModule, AuditLogModule],
  controllers: [WalletController],
  providers: [WalletService],
  exports: [WalletService],
})
export class WalletModule {}
