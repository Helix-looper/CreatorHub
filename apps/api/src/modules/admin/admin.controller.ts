import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { UpdateUserStatusDto, UpdateUserRoleDto } from './dto/admin-users.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, UserStatus, AuditAction } from '@prisma/client';

@ApiTags('Admin')
@Controller({ path: 'admin', version: '1' })
@Roles(UserRole.ADMIN)
@ApiBearerAuth('access-token')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: 'List platform users with filtering & pagination (Admin only)' })
  getUsers(
    @Query() pagination: PaginationDto,
    @Query('role') role?: UserRole,
    @Query('status') status?: UserStatus,
    @Query('search') search?: string,
  ) {
    return this.adminService.getUsers(pagination, role, status, search);
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Update user account status (suspend/activate)' })
  updateStatus(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return this.adminService.updateUserStatus(adminId, id, dto.status);
  }

  @Patch('users/:id/role')
  @ApiOperation({ summary: 'Update user account role' })
  updateRole(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return this.adminService.updateUserRole(adminId, id, dto.role);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'View platform audit logs' })
  getAuditLogs(
    @Query() pagination: PaginationDto,
    @Query('action') action?: AuditAction,
    @Query('userId') userId?: string,
  ) {
    return this.adminService.getAuditLogs(pagination, action, userId);
  }
}
