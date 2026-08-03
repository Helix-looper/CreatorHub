import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { RequestWithdrawalDto } from './dto/request-withdrawal.dto';
import { ReviewWithdrawalDto } from './dto/review-withdrawal.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, WithdrawalStatus } from '@prisma/client';

@ApiTags('Wallet & Withdrawals')
@Controller({ version: '1' })
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  // ── Creator Endpoints ──────────────────────────────────────────

  @Get('wallet')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get current creator wallet balance and summary' })
  getMyWallet(@CurrentUser('id') userId: string) {
    return this.walletService.getMyWallet(userId);
  }

  @Get('wallet/transactions')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get paginated transaction history' })
  getTransactions(
    @CurrentUser('id') userId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.walletService.getTransactions(userId, pagination);
  }

  @Post('withdrawals')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Request wallet balance withdrawal' })
  requestWithdrawal(
    @CurrentUser('id') userId: string,
    @Body() dto: RequestWithdrawalDto,
  ) {
    return this.walletService.requestWithdrawal(userId, dto);
  }

  @Get('withdrawals/my')
  @Roles(UserRole.CREATOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get creator withdrawal request history' })
  getMyWithdrawalRequests(@CurrentUser('id') userId: string) {
    return this.walletService.getMyWithdrawalRequests(userId);
  }

  // ── Admin Endpoints ───────────────────────────────────────────

  @Get('admin/withdrawals')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get all withdrawal requests (Admin only)' })
  getAllWithdrawals(
    @Query() pagination: PaginationDto,
    @Query('status') status?: WithdrawalStatus,
  ) {
    return this.walletService.getAllWithdrawalsForAdmin(pagination, status);
  }

  @Patch('admin/withdrawals/:id/approve')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Approve withdrawal request and process payment (Admin only)' })
  approveWithdrawal(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() dto: ReviewWithdrawalDto,
  ) {
    return this.walletService.approveWithdrawal(adminId, id, dto);
  }

  @Patch('admin/withdrawals/:id/reject')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Reject withdrawal request and refund balance (Admin only)' })
  rejectWithdrawal(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() dto: ReviewWithdrawalDto,
  ) {
    return this.walletService.rejectWithdrawal(adminId, id, dto);
  }
}
