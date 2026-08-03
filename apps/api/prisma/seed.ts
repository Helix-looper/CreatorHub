import { PrismaClient, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('🌱 Starting database seed...');

  // ── Admin User ────────────────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@creatorhub.io' },
    update: {},
    create: {
      email: 'admin@creatorhub.io',
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // ── Demo Brand ────────────────────────────────────────────────
  const brandPasswordHash = await bcrypt.hash('Brand@123456', 12);

  const brand = await prisma.user.upsert({
    where: { email: 'brand@example.com' },
    update: {},
    create: {
      email: 'brand@example.com',
      passwordHash: brandPasswordHash,
      role: UserRole.BRAND,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      brandProfile: {
        create: {
          companyName: 'Demo Brand Co.',
          industry: 'Technology',
          website: 'https://demobrand.example.com',
          description: 'A demo brand for testing CreatorHub.',
        },
      },
    },
  });
  console.log(`✅ Brand user: ${brand.email}`);

  // ── Demo Creator ──────────────────────────────────────────────
  const creatorPasswordHash = await bcrypt.hash('Creator@123456', 12);

  const creator = await prisma.user.upsert({
    where: { email: 'creator@example.com' },
    update: {},
    create: {
      email: 'creator@example.com',
      passwordHash: creatorPasswordHash,
      role: UserRole.CREATOR,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      creatorProfile: {
        create: {
          displayName: 'Demo Creator',
          bio: 'Lifestyle & tech content creator with a passion for authentic storytelling.',
          categories: ['technology', 'lifestyle', 'travel'],
          instagramUsername: 'demo_creator',
          followersCount: 85000,
          engagementRate: 4.2,
          isVerified: true,
        },
      },
      wallet: {
        create: {
          balance: 0,
          pendingBalance: 0,
          totalEarned: 0,
          totalWithdrawn: 0,
        },
      },
    },
  });
  console.log(`✅ Creator user: ${creator.email}`);

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────────────');
  console.log('Credentials:');
  console.log('  Admin:   admin@creatorhub.io   / Admin@123456');
  console.log('  Brand:   brand@example.com     / Brand@123456');
  console.log('  Creator: creator@example.com   / Creator@123456');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
