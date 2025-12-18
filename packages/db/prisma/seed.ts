import { PrismaClient, UserRole, OrderStatus } from '@prisma/client';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

// Simple hash function for demo (use bcrypt in production)
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('Starting database seed...');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@shop.com' },
    update: {},
    create: {
      email: 'admin@shop.com',
      password: hashPassword('admin123'),
      name: 'Admin User',
      role: UserRole.ADMIN,
    },
  });
  console.log('Created admin user:', admin.email);

  // Create test customer
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      password: hashPassword('customer123'),
      name: 'Test Customer',
      role: UserRole.CUSTOMER,
    },
  });
  console.log('Created customer user:', customer.email);

  // Create categories
  const laptops = await prisma.category.upsert({
    where: { name: 'Ноутбуки' },
    update: {},
    create: {
      name: 'Ноутбуки',
      description: 'Портативные компьютеры для работы и развлечений',
    },
  });

  const smartphones = await prisma.category.upsert({
    where: { name: 'Смартфоны' },
    update: {},
    create: {
      name: 'Смартфоны',
      description: 'Мобильные телефоны последнего поколения',
    },
  });

  const tablets = await prisma.category.upsert({
    where: { name: 'Планшеты' },
    update: {},
    create: {
      name: 'Планшеты',
      description: 'Планшетные компьютеры для работы и досуга',
    },
  });

  console.log('Created categories');

  // Create products - Laptops
  const macbook = await prisma.product.create({
    data: {
      name: 'MacBook Pro 16"',
      description:
        'Мощный ноутбук для профессионалов с процессором M3 Pro, 16GB RAM и 512GB SSD',
      price: 2499.99,
      stock_quantity: 15,
      category_id: laptops.id,
      images: {
        create: [
          {
            url: '/images/macbook-pro-1.jpg',
            alt_text: 'MacBook Pro 16 вид спереди',
            is_primary: true,
          },
          {
            url: '/images/macbook-pro-2.jpg',
            alt_text: 'MacBook Pro 16 вид сбоку',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Apple M3 Pro' },
          { key: 'Оперативная память', value: '16 GB' },
          { key: 'Накопитель', value: '512 GB SSD' },
          { key: 'Экран', value: '16.2" Retina Display' },
          { key: 'Вес', value: '2.15 кг' },
        ],
      },
    },
  });

  const dellXPS = await prisma.product.create({
    data: {
      name: 'Dell XPS 15',
      description: 'Премиум ноутбук с процессором Intel Core i7 и видеокартой NVIDIA RTX 4050',
      price: 1899.99,
      stock_quantity: 10,
      category_id: laptops.id,
      images: {
        create: [
          {
            url: '/images/dell-xps-1.jpg',
            alt_text: 'Dell XPS 15',
            is_primary: true,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Intel Core i7-13700H' },
          { key: 'Оперативная память', value: '16 GB DDR5' },
          { key: 'Накопитель', value: '1 TB SSD' },
          { key: 'Видеокарта', value: 'NVIDIA GeForce RTX 4050' },
          { key: 'Экран', value: '15.6" FHD+' },
        ],
      },
    },
  });

  // Create products - Smartphones
  const iphone = await prisma.product.create({
    data: {
      name: 'iPhone 15 Pro',
      description: 'Флагманский смартфон Apple с чипом A17 Pro и титановым корпусом',
      price: 1199.99,
      stock_quantity: 25,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/iphone-15-pro-1.jpg',
            alt_text: 'iPhone 15 Pro титановый синий',
            is_primary: true,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'A17 Pro' },
          { key: 'Память', value: '256 GB' },
          { key: 'Экран', value: '6.1" Super Retina XDR' },
          { key: 'Камера', value: '48MP основная + 12MP ультраширокоугольная' },
          { key: 'Аккумулятор', value: 'до 23 часов видео' },
        ],
      },
    },
  });

  const samsung = await prisma.product.create({
    data: {
      name: 'Samsung Galaxy S24 Ultra',
      description: 'Премиальный Android-смартфон с S Pen и AI функциями',
      price: 1299.99,
      stock_quantity: 20,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/samsung-s24-ultra-1.jpg',
            alt_text: 'Samsung Galaxy S24 Ultra',
            is_primary: true,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Snapdragon 8 Gen 3' },
          { key: 'Память', value: '512 GB' },
          { key: 'ОЗУ', value: '12 GB' },
          { key: 'Экран', value: '6.8" Dynamic AMOLED 2X' },
          { key: 'Камера', value: '200MP основная' },
        ],
      },
    },
  });

  // Create products - Tablets
  const ipadPro = await prisma.product.create({
    data: {
      name: 'iPad Pro 12.9"',
      description: 'Профессиональный планшет с чипом M2 и Liquid Retina XDR дисплеем',
      price: 1099.99,
      stock_quantity: 12,
      category_id: tablets.id,
      images: {
        create: [
          {
            url: '/images/ipad-pro-1.jpg',
            alt_text: 'iPad Pro 12.9',
            is_primary: true,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Apple M2' },
          { key: 'Память', value: '256 GB' },
          { key: 'Экран', value: '12.9" Liquid Retina XDR' },
          { key: 'Вес', value: '682 г' },
        ],
      },
    },
  });

  console.log('Created products');

  // Create sample reviews
  await prisma.review.create({
    data: {
      user_id: customer.id,
      product_id: macbook.id,
      rating: 5,
      comment: 'Отличный ноутбук! Очень быстрый и тихий. Батарея держит весь день.',
    },
  });

  await prisma.review.create({
    data: {
      user_id: customer.id,
      product_id: iphone.id,
      rating: 4,
      comment: 'Хороший телефон, но цена высокая. Камера супер!',
    },
  });

  console.log('Created reviews');

  // Create sample cart for customer
  const cart = await prisma.cart.create({
    data: {
      user_id: customer.id,
      items: {
        create: [
          {
            product_id: dellXPS.id,
            quantity: 1,
          },
        ],
      },
    },
  });

  console.log('Created cart for customer');

  // Create sample order
  await prisma.order.create({
    data: {
      user_id: customer.id,
      status: OrderStatus.DELIVERED,
      total_amount: 1199.99,
      delivery_address: 'г. Москва, ул. Примерная, д. 10, кв. 25',
      items: {
        create: [
          {
            product_id: iphone.id,
            quantity: 1,
            price_at_order: 1199.99,
          },
        ],
      },
    },
  });

  console.log('Created sample order');

  console.log('Database seed completed!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
