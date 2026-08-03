import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsService } from './campaigns.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditLogService } from '../audit-logs/audit-log.service';
import { EmailService } from '../../providers/email/email.service';
import { CampaignStatus, ApplicationStatus } from '@prisma/client';
import { ResourceNotFoundException } from '../../common/exceptions/business.exception';

describe('CampaignsService', () => {
  let campaignsService: CampaignsService;

  const mockPrismaService = {
    campaign: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    campaignApplication: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    creatorProfile: {
      findUnique: jest.fn(),
    },
  };

  const mockAuditLogService = {
    log: jest.fn().mockResolvedValue(undefined),
  };

  const mockEmailService = {
    sendCampaignStatusEmail: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: AuditLogService, useValue: mockAuditLogService },
        { provide: EmailService, useValue: mockEmailService },
      ],
    }).compile();

    campaignsService = module.get<CampaignsService>(CampaignsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findOne', () => {
    it('should throw ResourceNotFoundException if campaign does not exist', async () => {
      mockPrismaService.campaign.findUnique.mockResolvedValue(null);

      await expect(campaignsService.findOne('non-existent-id')).rejects.toThrow(
        ResourceNotFoundException,
      );
    });

    it('should return campaign details when campaign exists', async () => {
      const mockCampaign = {
        id: 'c-1',
        title: 'Test Campaign',
        status: CampaignStatus.PUBLISHED,
      };
      mockPrismaService.campaign.findUnique.mockResolvedValue(mockCampaign);

      const result = await campaignsService.findOne('c-1');
      expect(result).toEqual(mockCampaign);
    });
  });
});
