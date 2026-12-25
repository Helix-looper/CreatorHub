const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Verify brand_demo user
  const brand = await prisma.user.update({
    where: { email: 'brand_demo@creatorhub.io' },
    data: { emailVerified: true, status: 'ACTIVE' }
  });
  console.log('Brand verified:', brand.email, '| Status:', brand.status);

  // Also register and verify a creator
  const creatorExists = await prisma.user.findUnique({ where: { email: 'creator_demo@creatorhub.io' } });
  if (!creatorExists) {
    console.log('Creator does not exist yet - will be created via API');
  } else {
    const creator = await prisma.user.update({
      where: { email: 'creator_demo@creatorhub.io' },
      data: { emailVerified: true, status: 'ACTIVE' }
    });
    console.log('Creator verified:', creator.email, '| Status:', creator.status);
  }

  await prisma.$disconnect();
}

main().catch(e => { console.error(e.message); process.exit(1); });
