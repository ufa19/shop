"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var crypto = require("crypto");
var prisma = new client_1.PrismaClient();
// Simple hash function for demo (use bcrypt in production)
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var admin, customer, laptops, smartphones, tablets, macbook, dellXPS, iphone, samsung, ipadPro, cart;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('Starting database seed...');
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'admin@shop.com' },
                            update: {},
                            create: {
                                email: 'admin@shop.com',
                                password: hashPassword('admin123'),
                                name: 'Admin User',
                                role: client_1.UserRole.ADMIN,
                            },
                        })];
                case 1:
                    admin = _a.sent();
                    console.log('Created admin user:', admin.email);
                    return [4 /*yield*/, prisma.user.upsert({
                            where: { email: 'customer@example.com' },
                            update: {},
                            create: {
                                email: 'customer@example.com',
                                password: hashPassword('customer123'),
                                name: 'Test Customer',
                                role: client_1.UserRole.CUSTOMER,
                            },
                        })];
                case 2:
                    customer = _a.sent();
                    console.log('Created customer user:', customer.email);
                    return [4 /*yield*/, prisma.category.upsert({
                            where: { name: 'Ноутбуки' },
                            update: {},
                            create: {
                                name: 'Ноутбуки',
                                description: 'Портативные компьютеры для работы и развлечений',
                            },
                        })];
                case 3:
                    laptops = _a.sent();
                    return [4 /*yield*/, prisma.category.upsert({
                            where: { name: 'Смартфоны' },
                            update: {},
                            create: {
                                name: 'Смартфоны',
                                description: 'Мобильные телефоны последнего поколения',
                            },
                        })];
                case 4:
                    smartphones = _a.sent();
                    return [4 /*yield*/, prisma.category.upsert({
                            where: { name: 'Планшеты' },
                            update: {},
                            create: {
                                name: 'Планшеты',
                                description: 'Планшетные компьютеры для работы и досуга',
                            },
                        })];
                case 5:
                    tablets = _a.sent();
                    console.log('Created categories');
                    return [4 /*yield*/, prisma.product.create({
                            data: {
                                name: 'MacBook Pro 16"',
                                description: 'Мощный ноутбук для профессионалов с процессором M3 Pro, 16GB RAM и 512GB SSD',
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
                        })];
                case 6:
                    macbook = _a.sent();
                    return [4 /*yield*/, prisma.product.create({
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
                        })];
                case 7:
                    dellXPS = _a.sent();
                    return [4 /*yield*/, prisma.product.create({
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
                        })];
                case 8:
                    iphone = _a.sent();
                    return [4 /*yield*/, prisma.product.create({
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
                        })];
                case 9:
                    samsung = _a.sent();
                    return [4 /*yield*/, prisma.product.create({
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
                        })];
                case 10:
                    ipadPro = _a.sent();
                    console.log('Created products');
                    // Create sample reviews
                    return [4 /*yield*/, prisma.review.create({
                            data: {
                                user_id: customer.id,
                                product_id: macbook.id,
                                rating: 5,
                                comment: 'Отличный ноутбук! Очень быстрый и тихий. Батарея держит весь день.',
                            },
                        })];
                case 11:
                    // Create sample reviews
                    _a.sent();
                    return [4 /*yield*/, prisma.review.create({
                            data: {
                                user_id: customer.id,
                                product_id: iphone.id,
                                rating: 4,
                                comment: 'Хороший телефон, но цена высокая. Камера супер!',
                            },
                        })];
                case 12:
                    _a.sent();
                    console.log('Created reviews');
                    return [4 /*yield*/, prisma.cart.create({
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
                        })];
                case 13:
                    cart = _a.sent();
                    console.log('Created cart for customer');
                    // Create sample order
                    return [4 /*yield*/, prisma.order.create({
                            data: {
                                user_id: customer.id,
                                status: client_1.OrderStatus.DELIVERED,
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
                        })];
                case 14:
                    // Create sample order
                    _a.sent();
                    console.log('Created sample order');
                    console.log('Database seed completed!');
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .catch(function (e) {
    console.error('Error during seeding:', e);
    process.exit(1);
})
    .finally(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); });
