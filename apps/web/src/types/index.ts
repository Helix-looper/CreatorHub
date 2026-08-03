export type UserRole = 'ADMIN' | 'BRAND' | 'CREATOR';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
}

export interface CreatorProfile {
  id: string;
  userId: string;
  displayName: string;
  bio: string | null;
  categories: string[];
  instagramUsername: string | null;
  followersCount: number | null;
  engagementRate: number | null;
  portfolioUrl: string | null;
  websiteUrl: string | null;
  isVerified: boolean;
  completenessScore?: number;
  user?: Partial<User>;
}

export interface BrandProfile {
  id: string;
  userId: string;
  companyName: string;
  industry: string | null;
  website: string | null;
  description: string | null;
  logoUrl: string | null;
  user?: Partial<User>;
}

export type CampaignStatus = 'DRAFT' | 'PUBLISHED' | 'PAUSED' | 'CLOSED' | 'COMPLETED';
export type CampaignPlatform = 'INSTAGRAM' | 'YOUTUBE' | 'TIKTOK' | 'TWITTER' | 'LINKEDIN';

export interface Campaign {
  id: string;
  brandId: string;
  title: string;
  description: string;
  category: string;
  platform: CampaignPlatform;
  status: CampaignStatus;
  budget: number;
  rewardPerCreator: number;
  creatorsNeeded: number;
  creatorsApproved: number;
  requiredFollowers: number | null;
  requiredEngagement: number | null;
  deadline: string;
  publishedAt: string | null;
  createdAt: string;
  brand?: {
    id: string;
    brandProfile?: Partial<BrandProfile>;
  };
  _count?: {
    applications: number;
  };
}

export type ApplicationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PROOF_SUBMITTED'
  | 'PROOF_APPROVED'
  | 'PROOF_REJECTED'
  | 'COMPLETED';

export interface CampaignApplication {
  id: string;
  campaignId: string;
  creatorId: string;
  status: ApplicationStatus;
  pitch: string | null;
  proofUrl: string | null;
  proofNote: string | null;
  reviewNote: string | null;
  creditsEarned: number | null;
  createdAt: string;
  campaign?: Campaign;
  creator?: {
    id: string;
    email: string;
    avatarUrl: string | null;
    creatorProfile?: CreatorProfile;
  };
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface Transaction {
  id: string;
  walletId: string;
  type: 'CREDIT' | 'DEBIT' | 'WITHDRAWAL' | 'REFUND' | 'BONUS';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REVERSED';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
}

export type WithdrawalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSING' | 'PAID';

export interface WithdrawalRequest {
  id: string;
  walletId: string;
  amount: number;
  status: WithdrawalStatus;
  paymentMethod: string;
  paymentDetails: any;
  reviewNote: string | null;
  processedAt: string | null;
  createdAt: string;
  wallet?: {
    user: {
      id: string;
      email: string;
      creatorProfile?: { displayName: string };
    };
  };
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}
