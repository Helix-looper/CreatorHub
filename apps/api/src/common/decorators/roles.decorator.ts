import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Decorator that restricts a route to specific user roles.
 *
 * Usage:
 *   @Roles(UserRole.ADMIN, UserRole.BRAND)
 *   @Get('dashboard')
 *   getDashboard() { ... }
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
