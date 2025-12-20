import { PrismaClient, UserRole, OrderStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Hash password using bcrypt
async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

async function main() {
  console.log('Starting database seed...');

  // Clear existing data in correct order (respecting foreign keys)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.compareList.deleteMany();
  await prisma.productSpecification.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('Cleared existing data');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@shop.com' },
    update: {},
    create: {
      email: 'admin@shop.com',
      password: await hashPassword('admin123'),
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
      password: await hashPassword('customer123'),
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
      name: 'MacBook Pro 16" M3 Pro',
      description:
        'Мощный ноутбук для профессионалов с процессором M3 Pro, 16GB RAM и 512GB SSD. Идеален для видеомонтажа, разработки и дизайна.',
      price: 749990,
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
          {
            url: '/images/macbook-pro-3.jpg',
            alt_text: 'MacBook Pro 16 клавиатура',
            is_primary: false,
          },
          {
            url: '/images/macbook-pro-4.jpg',
            alt_text: 'MacBook Pro 16 в работе',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Apple M3 Pro 12-core' },
          { key: 'Оперативная память', value: '18 GB Unified Memory' },
          { key: 'Накопитель', value: '512 GB SSD' },
          { key: 'Экран', value: '16.2" Liquid Retina XDR (3456x2234)' },
          { key: 'Видеокарта', value: 'Apple M3 Pro 18-core GPU' },
          { key: 'Вес', value: '2.15 кг' },
          { key: 'Порты', value: '3x Thunderbolt 4, HDMI, SDXC, MagSafe 3' },
          { key: 'Батарея', value: 'до 22 часов' },
        ],
      },
    },
  });

  const dellXPS = await prisma.product.create({
    data: {
      name: 'Dell XPS 15 9530',
      description:
        'Премиум ноутбук с процессором Intel Core i7 13-го поколения и видеокартой NVIDIA RTX 4050. Отличный выбор для работы и игр.',
      price: 899990,
      stock_quantity: 10,
      category_id: laptops.id,
      images: {
        create: [
          {
            url: '/images/dell-xps-15-1.jpg',
            alt_text: 'Dell XPS 15 основное фото',
            is_primary: true,
          },
          {
            url: '/images/dell-xps-15-2.jpg',
            alt_text: 'Dell XPS 15 вид сбоку',
            is_primary: false,
          },
          {
            url: '/images/dell-xps-15-3.jpg',
            alt_text: 'Dell XPS 15 клавиатура',
            is_primary: false,
          },
          {
            url: '/images/dell-xps-15-4.jpg',
            alt_text: 'Dell XPS 15 в работе',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Intel Core i7-13700H (14 cores, до 5.0 GHz)' },
          { key: 'Оперативная память', value: '16 GB DDR5-4800' },
          { key: 'Накопитель', value: '1 TB NVMe SSD' },
          { key: 'Видеокарта', value: 'NVIDIA GeForce RTX 4050 6GB GDDR6' },
          { key: 'Экран', value: '15.6" FHD+ (1920x1200) InfinityEdge' },
          { key: 'Вес', value: '1.86 кг' },
          { key: 'Батарея', value: '86 WHr' },
        ],
      },
    },
  });

  const asusROG = await prisma.product.create({
    data: {
      name: 'ASUS ROG Strix G16',
      description:
        'Игровой ноутбук с процессором Intel Core i9 и NVIDIA RTX 4060. Высокая частота обновления экрана 165Hz для плавного геймплея.',
      price: 799990,
      stock_quantity: 8,
      category_id: laptops.id,
      images: {
        create: [
          {
            url: '/images/asus-rog-g16-1.jpg',
            alt_text: 'ASUS ROG Strix G16',
            is_primary: true,
          },
          {
            url: '/images/asus-rog-g16-2.jpg',
            alt_text: 'ASUS ROG Strix G16 с подсветкой',
            is_primary: false,
          },
          {
            url: '/images/asus-rog-g16-3.jpg',
            alt_text: 'ASUS ROG Strix G16 клавиатура',
            is_primary: false,
          },
          {
            url: '/images/asus-rog-g16-4.jpg',
            alt_text: 'ASUS ROG Strix G16 в игре',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Intel Core i9-13980HX' },
          { key: 'Оперативная память', value: '32 GB DDR5' },
          { key: 'Накопитель', value: '1 TB SSD' },
          { key: 'Видеокарта', value: 'NVIDIA GeForce RTX 4060 8GB' },
          { key: 'Экран', value: '16" FHD (1920x1200) 165Hz' },
          { key: 'RGB подсветка', value: 'Aura Sync' },
        ],
      },
    },
  });

  // Create products - Smartphones
  const iphone = await prisma.product.create({
    data: {
      name: 'iPhone 15 Pro 256GB',
      description:
        'Флагманский смартфон Apple с чипом A17 Pro и титановым корпусом. Невероятная производительность и камера профессионального уровня.',
      price: 714990,
      stock_quantity: 25,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/iphone-15-pro-1.jpg',
            alt_text: 'iPhone 15 Pro титановый синий',
            is_primary: true,
          },
          {
            url: '/images/iphone-15-pro-2.jpg',
            alt_text: 'iPhone 15 Pro вид сзади',
            is_primary: false,
          },
          {
            url: '/images/iphone-15-pro-3.jpg',
            alt_text: 'iPhone 15 Pro камеры',
            is_primary: false,
          },
          {
            url: '/images/iphone-15-pro-4.jpg',
            alt_text: 'iPhone 15 Pro в руке',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'A17 Pro (3nm)' },
          { key: 'Память', value: '256 GB' },
          { key: 'Оперативная память', value: '8 GB' },
          { key: 'Экран', value: '6.1" Super Retina XDR OLED (2556x1179)' },
          { key: 'Частота обновления', value: '120 Hz ProMotion' },
          { key: 'Камера', value: '48MP основная + 12MP ультраширокоугольная + 12MP телефото (3x)' },
          { key: 'Аккумулятор', value: 'до 23 часов видео' },
          { key: 'Материал корпуса', value: 'Титан класса 5' },
        ],
      },
    },
  });

  const samsung = await prisma.product.create({
    data: {
      name: 'Samsung Galaxy S24 Ultra 512GB',
      description:
        'Премиальный Android-смартфон с S Pen и AI функциями Galaxy AI. Революционные возможности AI для фото, перевода и работы.',
      price: 589990,
      stock_quantity: 20,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/samsung-s24-ultra-1.jpg',
            alt_text: 'Samsung Galaxy S24 Ultra',
            is_primary: true,
          },
          {
            url: '/images/samsung-s24-ultra-2.jpg',
            alt_text: 'Samsung Galaxy S24 Ultra с S Pen',
            is_primary: false,
          },
          {
            url: '/images/samsung-s24-ultra-3.jpg',
            alt_text: 'Samsung Galaxy S24 Ultra камеры',
            is_primary: false,
          },
          {
            url: '/images/samsung-s24-ultra-4.jpg',
            alt_text: 'Samsung Galaxy S24 Ultra в руке',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Snapdragon 8 Gen 3 for Galaxy' },
          { key: 'Память', value: '512 GB UFS 4.0' },
          { key: 'ОЗУ', value: '12 GB LPDDR5X' },
          { key: 'Экран', value: '6.8" Dynamic AMOLED 2X (3120x1440) 120Hz' },
          { key: 'Камера', value: '200MP основная + 50MP телефото (5x) + 10MP телефото (3x) + 12MP ультраширокоугольная' },
          { key: 'S Pen', value: 'Встроенный стилус' },
          { key: 'AI функции', value: 'Galaxy AI (Circle to Search, Live Translate)' },
        ],
      },
    },
  });

  const vivoX300 = await prisma.product.create({
    data: {
      name: 'VIVO X300 12/256GB',
      description:
        'Новинка 2025 года! Смартфон с MediaTek Dimensity 9400 и камерой с оптикой ZEISS. Отличное соотношение цены и качества.',
      price: 449990,
      stock_quantity: 18,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/vivo-x300-1.jpg',
            alt_text: 'VIVO X300',
            is_primary: true,
          },
          {
            url: '/images/vivo-x300-2.jpg',
            alt_text: 'VIVO X300 камера ZEISS',
            is_primary: false,
          },
          {
            url: '/images/vivo-x300-3.jpg',
            alt_text: 'VIVO X300 дисплей',
            is_primary: false,
          },
          {
            url: '/images/vivo-x300-4.jpg',
            alt_text: 'VIVO X300 в руке',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'MediaTek Dimensity 9400' },
          { key: 'Память', value: '256 GB UFS 4.0' },
          { key: 'ОЗУ', value: '12 GB LPDDR5X' },
          { key: 'Экран', value: '6.78" AMOLED (2800x1260) 120Hz' },
          { key: 'Камера', value: '50MP основная ZEISS + 50MP ультраширокоугольная + 50MP телефото (3x)' },
          { key: 'Аккумулятор', value: '5500 мАч, 90W быстрая зарядка' },
        ],
      },
    },
  });

  const vivoX300Pro = await prisma.product.create({
    data: {
      name: 'VIVO X300 Pro 16/512GB',
      description:
        'Флагман VIVO с передовой камерой ZEISS APO и защитой IP68. Snapdragon 8 Elite обеспечивает максимальную производительность.',
      price: 649990,
      stock_quantity: 12,
      category_id: smartphones.id,
      images: {
        create: [
          {
            url: '/images/vivo-x300-pro-1.jpg',
            alt_text: 'VIVO X300 Pro',
            is_primary: true,
          },
          {
            url: '/images/vivo-x300-pro-2.jpg',
            alt_text: 'VIVO X300 Pro камера ZEISS APO',
            is_primary: false,
          },
          {
            url: '/images/vivo-x300-pro-3.jpg',
            alt_text: 'VIVO X300 Pro защита IP68',
            is_primary: false,
          },
          {
            url: '/images/vivo-x300-pro-4.jpg',
            alt_text: 'VIVO X300 Pro дисплей',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Qualcomm Snapdragon 8 Elite' },
          { key: 'Память', value: '512 GB UFS 4.0' },
          { key: 'ОЗУ', value: '16 GB LPDDR5X' },
          { key: 'Экран', value: '6.78" LTPO AMOLED (2800x1260) 120Hz' },
          { key: 'Камера', value: '50MP основная ZEISS APO + 50MP ультраширокоугольная + 200MP телефото (4.3x)' },
          { key: 'Аккумулятор', value: '6000 мАч, 90W проводная + 50W беспроводная зарядка' },
          { key: 'Защита', value: 'IP68 + IP69 (от воды и пыли)' },
          { key: 'Стекло', value: 'Diamond Armor Glass' },
        ],
      },
    },
  });

  // Create products - Tablets
  const ipadPro = await prisma.product.create({
    data: {
      name: 'iPad Pro 12.9" M2 256GB',
      description:
        'Профессиональный планшет с чипом M2 и Liquid Retina XDR дисплеем. Идеален для творчества, работы и развлечений.',
      price: 649990,
      stock_quantity: 12,
      category_id: tablets.id,
      images: {
        create: [
          {
            url: '/images/ipad-pro-1.jpg',
            alt_text: 'iPad Pro 12.9',
            is_primary: true,
          },
          {
            url: '/images/ipad-pro-2.jpg',
            alt_text: 'iPad Pro с Apple Pencil',
            is_primary: false,
          },
          {
            url: '/images/ipad-pro-3.jpg',
            alt_text: 'iPad Pro дисплей',
            is_primary: false,
          },
          {
            url: '/images/ipad-pro-4.jpg',
            alt_text: 'iPad Pro в работе',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Apple M2 8-core' },
          { key: 'Память', value: '256 GB' },
          { key: 'ОЗУ', value: '8 GB' },
          { key: 'Экран', value: '12.9" Liquid Retina XDR (2732x2048)' },
          { key: 'ProMotion', value: '120 Hz' },
          { key: 'Камера', value: '12MP основная + 10MP ультраширокоугольная' },
          { key: 'Вес', value: '682 г (Wi-Fi модель)' },
          { key: 'Поддержка', value: 'Apple Pencil 2, Magic Keyboard' },
        ],
      },
    },
  });

  const ipadAir = await prisma.product.create({
    data: {
      name: 'iPad Air 11" M2 128GB',
      description:
        'Легкий и мощный планшет с чипом M2. Отличный выбор для учебы, работы и творчества по доступной цене.',
      price: 379990,
      stock_quantity: 20,
      category_id: tablets.id,
      images: {
        create: [
          {
            url: '/images/ipad-air-1.jpg',
            alt_text: 'iPad Air',
            is_primary: true,
          },
          {
            url: '/images/ipad-air-2.jpg',
            alt_text: 'iPad Air вид сбоку',
            is_primary: false,
          },
          {
            url: '/images/ipad-air-3.jpg',
            alt_text: 'iPad Air с Apple Pencil',
            is_primary: false,
          },
          {
            url: '/images/ipad-air-4.jpg',
            alt_text: 'iPad Air дисплей',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Apple M2' },
          { key: 'Память', value: '128 GB' },
          { key: 'Экран', value: '11" Liquid Retina (2360x1640)' },
          { key: 'Вес', value: '462 г' },
        ],
      },
    },
  });

  const samsungTabS9 = await prisma.product.create({
    data: {
      name: 'Samsung Galaxy Tab S9 Ultra',
      description:
        'Огромный 14.6" планшет на Android с S Pen в комплекте. Идеален для многозадачности, рисования и просмотра контента.',
      price: 549990,
      stock_quantity: 8,
      category_id: tablets.id,
      images: {
        create: [
          {
            url: '/images/samsung-tab-s9-ultra-1.jpg',
            alt_text: 'Samsung Galaxy Tab S9 Ultra',
            is_primary: true,
          },
          {
            url: '/images/samsung-tab-s9-ultra-2.jpg',
            alt_text: 'Samsung Galaxy Tab S9 Ultra с S Pen',
            is_primary: false,
          },
          {
            url: '/images/samsung-tab-s9-ultra-3.jpg',
            alt_text: 'Samsung Galaxy Tab S9 Ultra дисплей',
            is_primary: false,
          },
          {
            url: '/images/samsung-tab-s9-ultra-4.jpg',
            alt_text: 'Samsung Galaxy Tab S9 Ultra в работе',
            is_primary: false,
          },
        ],
      },
      specifications: {
        create: [
          { key: 'Процессор', value: 'Snapdragon 8 Gen 2' },
          { key: 'Память', value: '256 GB' },
          { key: 'ОЗУ', value: '12 GB' },
          { key: 'Экран', value: '14.6" Dynamic AMOLED 2X (2960x1848) 120Hz' },
          { key: 'S Pen', value: 'В комплекте' },
          { key: 'Защита', value: 'IP68' },
          { key: 'Вес', value: '737 г' },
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
      comment:
        'Отличный ноутбук! Очень быстрый и тихий. Батарея держит весь день работы. M3 Pro справляется с любыми задачами.',
    },
  });

  await prisma.review.create({
    data: {
      user_id: customer.id,
      product_id: iphone.id,
      rating: 5,
      comment: 'Лучший iPhone! Камера просто фантастика, особенно портретный режим. Титан выглядит премиально.',
    },
  });

  await prisma.review.create({
    data: {
      user_id: customer.id,
      product_id: vivoX300Pro.id,
      rating: 5,
      comment: 'Невероятная камера! ZEISS APO действительно работает. Батарея на 6000 мАч держит 2 дня активного использования.',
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
            product_id: vivoX300.id,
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
      total_amount: 714990,
      delivery_address: 'г. Алматы, мкр. Самал-2, д. 111, кв. 45',
      items: {
        create: [
          {
            product_id: iphone.id,
            quantity: 1,
            price_at_order: 714990,
          },
        ],
      },
    },
  });

  console.log('Created sample order');

  // Create another order with different status
  await prisma.order.create({
    data: {
      user_id: customer.id,
      status: OrderStatus.PROCESSING,
      total_amount: 899990,
      delivery_address: 'г. Алматы, пр. Абая, д. 52, офис 301',
      items: {
        create: [
          {
            product_id: dellXPS.id,
            quantity: 1,
            price_at_order: 899990,
          },
        ],
      },
    },
  });

  console.log('Created second sample order');

  // Create wishlist for customer
  await prisma.wishlist.createMany({
    data: [
      {
        user_id: customer.id,
        product_id: macbook.id,
      },
      {
        user_id: customer.id,
        product_id: ipadPro.id,
      },
    ],
  });

  console.log('Created wishlist items');

  // Create compare list for customer (comparing smartphones)
  await prisma.compareList.createMany({
    data: [
      {
        user_id: customer.id,
        product_id: iphone.id,
      },
      {
        user_id: customer.id,
        product_id: samsungS24.id,
      },
      {
        user_id: customer.id,
        product_id: vivoX300.id,
      },
    ],
  });

  console.log('Created compare list items');

  console.log('Database seed completed!');
  console.log('Products created with KZT prices:');
  console.log('- MacBook Pro 16" M3 Pro: 749,990 ₸');
  console.log('- Dell XPS 15: 899,990 ₸');
  console.log('- ASUS ROG Strix G16: 799,990 ₸');
  console.log('- iPhone 15 Pro: 714,990 ₸');
  console.log('- Samsung S24 Ultra: 589,990 ₸');
  console.log('- VIVO X300: 449,990 ₸');
  console.log('- VIVO X300 Pro: 649,990 ₸');
  console.log('- iPad Pro 12.9": 649,990 ₸');
  console.log('- iPad Air 11": 379,990 ₸');
  console.log('- Samsung Tab S9 Ultra: 549,990 ₸');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
