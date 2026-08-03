import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { PaginationDto, paginate, getPrismaSkipTake } from '../../common/dto/pagination.dto';
import { ResourceNotFoundException } from '../../common/exceptions/business.exception';
import { UserRole, UserStatus, AuditAction, Prisma } from '@prisma/client';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async getUsers(pagination: PaginationDto, role?: UserRole, status?: UserStatus, search?: string) {
    const { page = 1, limit = 20 } = pagination;
    const { skip, take } = getPrismaSkipTake(page, limit);

    const where: Prisma.UserWhereInput = {
      ...(role && { role }),
      ...(status && { status }),
      ...(search && {
        email: { contains: search, mode: 'insensitive' },
      }),
    };

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          role: true,
          status: true,
          emailVerified: true,
          avatarUrl: true,
          createdAt: true,
          creatorProfile: { select: { displayName: true } },
          brandProfile: { select: { companyName: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async updateUserStatus(adminId: string, targetUserId: string, newStatus: UserStatus) {
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) throw new ResourceNotFoundException('User', targetUserId);

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { status: newStatus },
    });

    const action = newStatus === UserStatus.SUSPENDED ? AuditAction.USER_SUSPENDED : AuditAction.USER_ACTIVATED;
    await this.auditLogService.log({
      userId: adminId,
      action,
      metadata: { targetUserId, newStatus },
    });

    return updated;
  }

  async updateUserRole(adminId: string, targetUserId: string, newRole: UserRole) {
    const user = await this.prisma.user.findUnique({ where: { id: targetUserId } });
    if (!user) throw new ResourceNotFoundException('User', targetUserId);

    const updated = await this.prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole },
    });

    await this.auditLogService.log({
      userId: adminId,
      action: AuditAction.ROLE_CHANGED,
      metadata: { targetUserId, oldRole: user.role, newRole },
    });

    return updated;
  }

  async getAuditLogs(pagination: PaginationDto, action?: AuditAction, userId?: string) {
    return this.auditLogService.findAll(pagination, { action, userId });
  }
}
