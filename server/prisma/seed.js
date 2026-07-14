const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Seed admin
  const adminPassword = await bcrypt.hash('admin@123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPassword
    }
  });
  console.log('Admin seeded:', admin.username);

  // 2. Seed products
  const products = [
    {
      name: 'Acoustic Elite Wireless Headphones',
      category: 'Electronics',
      description: 'Experience immersive studio-quality audio with advanced active noise cancellation and a comfortable 40-hour battery life.',
      price: 149.99,
      stock: 12,
      imageUrl: '/uploads/headphones.png',
      adminPhone: '+1987654321',
      adminEmail: 'admin@ecommerce.com'
    },
    {
      name: 'Chronos Smart Watch Series 5',
      category: 'Electronics',
      description: 'Keep track of health metrics, heart rate, and workouts. Sleek AMOLED display with ambient mode and water resistance up to 50m.',
      price: 249.50,
      stock: 8,
      imageUrl: '/uploads/smartwatch.png',
      adminPhone: '+1987654321',
      adminEmail: 'admin@ecommerce.com'
    },
    {
      name: 'Minimalist Horween Leather Wallet',
      category: 'Accessories',
      description: 'Handcrafted from genuine full-grain leather, features RFID shielding protection and holds up to 8 cards plus cash folded.',
      price: 45.00,
      stock: 30,
      imageUrl: '/uploads/wallet.png',
      adminPhone: '+1987654321',
      adminEmail: 'admin@ecommerce.com'
    },
    {
      name: 'Apex Trail Running Shoes',
      category: 'Footwear',
      description: 'Designed for rugged terrain with high-grip Vibram outsoles and lightweight breathable mesh upper mesh construction.',
      price: 110.00,
      stock: 15,
      imageUrl: '/uploads/shoes.png',
      adminPhone: '+1987654321',
      adminEmail: 'admin@ecommerce.com'
    }
  ];

  for (const item of products) {
    const prod = await prisma.product.create({
      data: item
    });
    console.log(`Product created: ${prod.name}`);
  }

  console.log('Seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
