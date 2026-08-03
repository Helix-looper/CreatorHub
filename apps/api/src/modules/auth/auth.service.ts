import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { EmailService } from '../../providers/email/email.service';
import {
  DuplicateResourceException,
} from '../../common/exceptions/business.exception';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { GoogleProfile } from './strategies/google.strategy';
import type { JwtRefreshPayload } from './strategies/jwt-refresh.strategy';
import { AuditAction, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomUUID } from 'crypto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    emailVerified: boolean;
    avatarUrl: string | null;
  };
  tokens: AuthTokens;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly BCRYPT_ROUNDS = 12;
  private readonly ACCESS_TOKEN_TTL = 15 * 60;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditLogService: AuditLogService,
    private readonly emailService: EmailService,
  ) {}

  // ── Register ───────────────────────────────────────────────────

  async register(
    dto: RegisterDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ message: string }> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    if (existing) {
      throw new DuplicateResourceException('User', 'email');
    }

    const passwordHash = await bcrypt.hash(dto.password, this.BCRYPT_ROUNDS);
    const role = (dto.role as UserRole) ?? UserRole.CREATOR;

    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash,
          role,
          status: UserStatus.PENDING_VERIFICATION,
        },
      });

      if (role === UserRole.CREATOR) {
        await tx.creatorProfile.create({
          data: {
            userId: newUser.id,
            displayName: dto.email.split('@')[0],
          },
        });
        await tx.wallet.create({ data: { userId: newUser.id } });
      } else if (role === UserRole.BRAND) {
        await tx.brandProfile.create({
          data: {
            userId: newUser.id,
            companyName: dto.email.split('@')[0],
          },
        });
      }

      return newUser;
    });

    const verificationToken = this.generateEmailVerificationToken(user.id, user.email);
    this.emailService
      .sendWelcomeEmail({ to: user.email, verificationToken, role })
      .catch((err) => this.logger.error('Failed to send welcome email', err));

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.REGISTER,
      metadata: { email: user.email, role },
      ipAddress,
      userAgent,
    });

    return { message: 'Registration successful. Please check your email to verify your account.' };
  }

  // ── Login ──────────────────────────────────────────────────────

  async login(
    dto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
    });

    const dummyHash = '$2a$12$LHjuBEIxhSEGFSwZE4z1KOtLFMH3d0xVblgXxRsMgS5xflGLdNrca';
    const passwordToCheck = user?.passwordHash ?? dummyHash;
    const isValid = await bcrypt.compare(dto.password, passwordToCheck);

    if (!user || !isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException('Your account has been suspended. Please contact support.');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException(
        'Please verify your email address before logging in. Check your inbox.',
      );
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      metadata: { email: user.email },
      ipAddress,
      userAgent,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        avatarUrl: user.avatarUrl,
      },
      tokens,
    };
  }

  // ── Logout ─────────────────────────────────────────────────────

  async logout(
    userId: string,
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    const tokenHash = this.hashToken(refreshToken);

    await this.prisma.refreshToken.updateMany({
      where: { userId, tokenHash },
      data: { isRevoked: true },
    });

    await this.auditLogService.log({
      userId,
      action: AuditAction.LOGOUT,
      ipAddress,
      userAgent,
    });
  }

  // ── Refresh Tokens ─────────────────────────────────────────────

  async refreshTokens(
    payload: JwtRefreshPayload & { rawToken: string },
  ): Promise<AuthTokens> {
    const tokenHash = this.hashToken(payload.rawToken);

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, email: true, role: true, status: true } } },
    });

    if (!storedToken || storedToken.isRevoked) {
      if (storedToken?.family) {
        await this.revokeTokenFamily(storedToken.family);
        this.logger.warn(`Token reuse detected for family: ${storedToken.family}`);
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (new Date() > storedToken.expiresAt) {
      await this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    if (storedToken.user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException('Account suspended');
    }

    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    return this.generateTokens(
      storedToken.user.id,
      storedToken.user.email,
      storedToken.user.role,
      storedToken.family,
    );
  }

  // ── Email Verification ─────────────────────────────────────────

  async verifyEmail(token: string): Promise<{ message: string }> {
    const payload = this.verifySignedToken(
      token,
      this.configService.get<string>('jwt.emailVerificationSecret')!,
      'email_verification',
    );

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new BadRequestException('Invalid verification token');
    }

    if (user.emailVerified) {
      return { message: 'Email already verified. You can log in.' };
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, status: UserStatus.ACTIVE },
    });

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.EMAIL_VERIFIED,
      metadata: { email: user.email },
    });

    return { message: 'Email verified successfully. You can now log in.' };
  }

  // ── Forgot Password ────────────────────────────────────────────

  async forgotPassword(email: string, ipAddress?: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    const msg = 'If an account exists with this email, you will receive a password reset link shortly.';

    if (!user || user.googleId) {
      return { message: msg };
    }

    const resetToken = this.generatePasswordResetToken(user.id, user.email);
    this.emailService
      .sendPasswordResetEmail({ to: user.email, resetToken })
      .catch((err) => this.logger.error('Failed to send password reset email', err));

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.PASSWORD_RESET_REQUESTED,
      metadata: { email: user.email },
      ipAddress,
    });

    return { message: msg };
  }

  // ── Reset Password ─────────────────────────────────────────────

  async resetPassword(
    token: string,
    newPassword: string,
    ipAddress?: string,
  ): Promise<{ message: string }> {
    const payload = this.verifySignedToken(
      token,
      this.configService.get<string>('jwt.passwordResetSecret')!,
      'password_reset',
    );

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const passwordHash = await bcrypt.hash(newPassword, this.BCRYPT_ROUNDS);

    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
      this.prisma.refreshToken.updateMany({
        where: { userId: user.id },
        data: { isRevoked: true },
      }),
    ]);

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.PASSWORD_RESET_COMPLETED,
      metadata: { email: user.email },
      ipAddress,
    });

    return { message: 'Password reset successfully. You can now log in with your new password.' };
  }

  // ── Google OAuth ───────────────────────────────────────────────

  async googleAuth(profile: GoogleProfile, ipAddress?: string): Promise<AuthResponse> {
    let user = await this.prisma.user.findFirst({
      where: { OR: [{ googleId: profile.googleId }, { email: profile.email.toLowerCase() }] },
    });

    if (!user) {
      user = await this.prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email: profile.email.toLowerCase(),
            googleId: profile.googleId,
            emailVerified: true,
            status: UserStatus.ACTIVE,
            role: UserRole.CREATOR,
            avatarUrl: profile.avatarUrl,
          },
        });
        await tx.creatorProfile.create({
          data: { userId: newUser.id, displayName: profile.displayName },
        });
        await tx.wallet.create({ data: { userId: newUser.id } });
        return newUser;
      });

      await this.auditLogService.log({
        userId: user.id,
        action: AuditAction.REGISTER,
        metadata: { via: 'google', email: user.email },
        ipAddress,
      });
    } else if (!user.googleId) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { googleId: profile.googleId, emailVerified: true, status: UserStatus.ACTIVE },
      });
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException('Your account has been suspended.');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    await this.auditLogService.log({
      userId: user.id,
      action: AuditAction.LOGIN,
      metadata: { via: 'google' },
      ipAddress,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        avatarUrl: user.avatarUrl,
      },
      tokens,
    };
  }

  // ── Resend Verification ────────────────────────────────────────

  async resendVerification(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    const msg = 'If your account exists and is unverified, a new link has been sent.';

    if (!user || user.emailVerified) return { message: msg };

    const verificationToken = this.generateEmailVerificationToken(user.id, user.email);
    this.emailService
      .sendVerificationEmail({ to: user.email, verificationToken })
      .catch((err) => this.logger.error('Failed to resend verification email', err));

    return { message: msg };
  }

  // ── Private Helpers ────────────────────────────────────────────

  private async generateTokens(
    userId: string,
    email: string,
    role: UserRole,
    existingFamily?: string,
  ): Promise<AuthTokens> {
    const family = existingFamily ?? randomUUID();
    const accessTokenRaw = randomBytes(64).toString('hex');
    const refreshTokenRaw = randomBytes(64).toString('hex');

    const accessSecret = this.configService.get<string>('jwt.accessSecret')!;
    const accessExpiresIn = this.configService.get<string>('jwt.accessExpiresIn', '15m');

    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role },
      { secret: accessSecret, expiresIn: accessExpiresIn as `${number}${'s' | 'm' | 'h' | 'd'}` },
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const tokenHash = this.hashToken(refreshTokenRaw);

    await this.prisma.refreshToken.create({
      data: { userId, tokenHash, family, expiresAt, isRevoked: false },
    });

    return { accessToken, refreshToken: refreshTokenRaw, expiresIn: this.ACCESS_TOKEN_TTL };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async revokeTokenFamily(family: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { family },
      data: { isRevoked: true },
    });
  }

  private generateEmailVerificationToken(userId: string, email: string): string {
    const secret = this.configService.get<string>('jwt.emailVerificationSecret')!;
    const expiresIn = this.configService.get<string>('jwt.emailVerificationExpiresIn', '24h');
    return this.jwtService.sign(
      { sub: userId, email, type: 'email_verification' },
      { secret, expiresIn: expiresIn as `${number}${'s' | 'm' | 'h' | 'd'}` },
    );
  }

  private generatePasswordResetToken(userId: string, email: string): string {
    const secret = this.configService.get<string>('jwt.passwordResetSecret')!;
    const expiresIn = this.configService.get<string>('jwt.passwordResetExpiresIn', '1h');
    return this.jwtService.sign(
      { sub: userId, email, type: 'password_reset' },
      { secret, expiresIn: expiresIn as `${number}${'s' | 'm' | 'h' | 'd'}` },
    );
  }

  private verifySignedToken(token: string, secret: string, expectedType: string): { sub: string; email: string } {
    try {
      const payload = this.jwtService.verify<{ sub: string; email: string; type: string }>(
        token,
        { secret },
      );
      if (payload.type !== expectedType) throw new BadRequestException('Invalid token type');
      return payload;
    } catch {
      throw new BadRequestException('Invalid or expired token');
    }
  }
}
