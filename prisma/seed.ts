import { PrismaClient, Role, ProductCategory } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create a sample Braider
  const braider = await prisma.user.upsert({
    where: { email: 'braider@example.com' },
    update: {},
    create: {
      email: 'braider@example.com',
      password_hash: 'hashed_password_123', // In a real app, use bcrypt
      role: Role.BRAIDER,
      profile: {
        create: {
          bio: 'Expert braider with 10 years of experience in knotless and box braids.',
          business_name: 'Luxury Braid Studio',
          location_lat: 40.7128,
          location_lng: -74.0060,
          rating: 4.9,
        },
      },
    },
  });

  // 2. Create a sample Client
  const client = await prisma.user.upsert({
    where: { email: 'client@example.com' },
    update: {},
    create: {
      email: 'client@example.com',
      password_hash: 'hashed_password_456',
      role: Role.CLIENT,
      profile: {
        create: {
          bio: 'Beauty enthusiast.',
        },
      },
    },
  });

  // 3. Create a sample Seller
  const seller = await prisma.user.upsert({
    where: { email: 'seller@example.com' },
    update: {},
    create: {
      email: 'seller@example.com',
      password_hash: 'hashed_password_789',
      role: Role.SELLER,
      profile: {
        create: {
          business_name: 'Elite Hair Supplies',
        },
      },
    },
  });

  // 4. Create sample Services for the braider
  const service1 = await prisma.service.create({
    data: {
      braider_id: braider.id,
      name: 'Knotless Braids (Medium)',
      description: 'Classic knotless braids, medium size, mid-back length.',
      price: 200.00,
      deposit_amount: 50.00,
      duration_minutes: 360,
    },
  });

  const service2 = await prisma.service.create({
    data: {
      braider_id: braider.id,
      name: 'Box Braids (Large)',
      description: 'Traditional box braids, large size, waist length.',
      price: 150.00,
      deposit_amount: 40.00,
      duration_minutes: 240,
    },
  });

  // 5. Create sample Products for the seller
  await prisma.product.create({
    data: {
      seller_id: seller.id,
      name: 'Edge Control Supreme',
      description: 'Long-lasting hold for perfect edges.',
      price: 15.99,
      stock_quantity: 50,
      category: ProductCategory.ACCESSORIES,
    },
  });

  await prisma.product.create({
    data: {
      seller_id: seller.id,
      name: 'Pre-Stretched Kanekalon Hair',
      description: 'High-quality hair for braiding, 24 inches.',
      price: 7.50,
      stock_quantity: 100,
      category: ProductCategory.HAIR,
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
