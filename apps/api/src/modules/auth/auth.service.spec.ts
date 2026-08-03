import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { EmailService } from '../../providers/email/email.service';
import { UserRole, UserStatus } from '@prisma/client';
import { DuplicateResourceException } from '../../common/exceptions/business.exception';

describe('AuthService', () => {
  let authService: AuthService;
  let prismaService: PrismaService;

  const mockPrismaService: any = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    creatorProfile: { create: jest.fn() },
    wallet: { create: jest.fn() },
    $transaction: jest.fn((callback: any) => callback(mockPrismaService)),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-signed-token'),
    signAsync: jest.fn().mockResolvedValue('mock-jwt-access-token'),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: any) => {
      const configMap: Record<string, string> = {
        'jwt.accessSecret': 'mock-access-secret-32-chars-minimum-length',
        'jwt.accessExpiresIn': '15m',
        'jwt.refreshSecret': 'mock-refresh-secret-32-chars-minimum-length',
        'jwt.emailVerificationSecret': 'mock-verification-secret-32-chars-long',
      };
      return configMap[key] || defaultValue;
    }),
  };

  const mockAuditLogService = {
    log: jest.fn().mockResolvedValue(undefined),
  };

  const mockEmailService = {
    sendWelcomeEmail: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: AuditLogService, useValue: mockAuditLogService },
        { provide: EmailService, useValue: mockEmailService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should throw DuplicateResourceException if user already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({ id: 'existing-id' });

      await expect(
        authService.register({
          email: 'test@example.com',
          password: 'Password@123',
          role: UserRole.CREATOR,
        }),
      ).rejects.toThrow(DuplicateResourceException);
    });

    it('should create user, profile, and wallet when registering new creator', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue({
        id: 'new-user-id',
        email: 'test@example.com',
        role: UserRole.CREATOR,
        status: UserStatus.PENDING_VERIFICATION,
      });

      const result = await authService.register({
        email: 'test@example.com',
        password: 'Password@123',
        role: UserRole.CREATOR,
      });

      expect(result.message).toContain('Registration successful');
      expect(mockPrismaService.user.create).toHaveBeenCalled();
      expect(mockAuditLogService.log).toHaveBeenCalled();
    });
  });
});
