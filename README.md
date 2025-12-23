# TechShop - E-commerce Platform

Полнофункциональная платформа интернет-магазина электроники, построенная с использованием современного tech stack.

**Статус проекта**: Production-ready MVP ✅

## 🚀 Tech Stack

### Backend
- **Fastify** - быстрый web framework
- **Prisma ORM** - типобезопасная работа с БД
- **PostgreSQL** - реляционная БД
- **JWT** - аутентификация
- **Zod** - валидация данных
- **TypeScript** - типизация

### Frontend
- **Next.js 14** - React framework (App Router)
- **TanStack Query** - управление серверным состоянием
- **Zustand** - управление клиентским состоянием
- **Tailwind CSS** - стилизация
- **Recharts** - графики и аналитика (админка)
- **React Hot Toast** - уведомления
- **TypeScript** - типизация

### Infrastructure
- **pnpm workspaces** - монорепозиторий
- **Turbo** - оркестрация сборки
- **Docker** - контейнеризация
- **ESLint + Prettier** - линтинг и форматирование

## 📁 Структура проекта

```
shop/
├── apps/
│   ├── api/              # Fastify Backend API
│   ├── web/              # Next.js Frontend (клиенты)
│   └── admin/            # Next.js Admin Panel (администраторы)
├── packages/
│   ├── db/               # Prisma ORM + схема БД
│   ├── types/            # Общие TypeScript типы
│   └── ui/               # UI компоненты (React)
├── docker-compose.yml    # PostgreSQL container
├── turbo.json           # Turbo конфигурация
└── pnpm-workspace.yaml  # Workspace config
```

## 🎯 Функциональность

### Реализовано:

#### Backend API (Fastify)
- ✅ **Authentication** - регистрация, вход, JWT
- ✅ **Products** - CRUD, фильтрация, поиск, пагинация, soft delete
- ✅ **Categories** - CRUD, защита от удаления с товарами
- ✅ **Cart** - гостевые и пользовательские корзины, управление товарами
- ✅ **Orders** - создание, список, обновление статусов, снэпшот цен
- ✅ **Reviews** - отзывы и рейтинги (1-5 звезд)
- ✅ **Wishlist** - список желаемого
- ✅ **Compare** - сравнение товаров (макс. 4)
- ✅ **Users** - профиль пользователя

#### Frontend Web (Next.js)
- ✅ **Главная страница** - Hero, категории, features
- ✅ **Каталог товаров** - список, фильтры, поиск, сортировка, пагинация
- ✅ **Страница товара** - детали, галерея, характеристики, корзина, отзывы
- ✅ **Корзина** - управление товарами, расчет суммы, гостевая поддержка
- ✅ **Оформление заказа** - форма с доставкой, подтверждение
- ✅ **История заказов** - просмотр своих заказов, детали
- ✅ **Wishlist** - список желаемого, добавление в корзину
- ✅ **Compare** - сравнение товаров (до 4 шт)
- ✅ **Аутентификация** - вход, регистрация, JWT
- ✅ **Навигация** - Header, Footer, адаптивный дизайн

#### Admin Panel (Next.js)
- ✅ **Dashboard с аналитикой** - графики, статистика в реальном времени
  - Общая статистика (заказы, выручка, пользователи, товары)
  - График продаж за 30 дней (заказы + выручка)
  - Распределение заказов по статусам
  - Топ-10 товаров по продажам
  - Последние 10 заказов
  - Автообновление каждые 30 секунд
- ✅ **Управление товарами** - полный CRUD, загрузка медиа
  - Загрузка изображений (JPEG, PNG, WebP)
  - Загрузка видео (WebM, MP4)
  - Preview медиафайлов
  - Управление характеристиками (key-value спецификации)
  - Soft delete товаров
- ✅ **Управление категориями** - создание, редактирование, удаление
- ✅ **Управление заказами** - просмотр, изменение статусов, пагинация
- ✅ **Аутентификация** - вход с проверкой роли ADMIN, гидратация Zustand
- ✅ **Защита маршрутов** - автоматический редирект
- ✅ **Sidebar навигация** - удобное меню с разделами
- ✅ **Красивые уведомления** - информативные toast-сообщения с иконками

#### База данных (Prisma + PostgreSQL)
- ✅ 12 моделей: User, Product, Category, ProductImage, ProductSpecification, Cart, CartItem, Order, OrderItem, Wishlist, CompareList, Review
- ✅ Индексы для оптимизации запросов
- ✅ Soft delete для продуктов
- ✅ Seed данные для тестирования (10 товаров, 39 изображений, 69 характеристик)

### Запланированные улучшения (P2):
- ⏳ Unit и E2E тесты (Vitest, Playwright)
- ⏳ Управление пользователями в админке
- ⏳ Валидация отзывов (только для доставленных заказов)
- ⏳ Email уведомления
- ⏳ Реальная оплата (Stripe, PayPal)
- ⏳ PWA функциональность
- ⏳ Экспорт данных (CSV, Excel)

## 🛠️ Установка и запуск

### Требования
- Node.js >= 14.21.0
- pnpm >= 7.0.0
- Docker (для PostgreSQL)

### 1. Установка зависимостей

```bash
# Установить pnpm глобально (если еще не установлен)
npm install -g pnpm

# Включить Corepack для управления версией pnpm
corepack enable

# Установить зависимости
pnpm install
```

### 2. Запуск PostgreSQL

```bash
# Запустить Docker контейнер с PostgreSQL
pnpm docker:up

# Проверить, что контейнер запущен
docker ps
```

### 3. Настройка базы данных

```bash
# Создать таблицы
pnpm db:migrate

# Заполнить тестовыми данными
pnpm db:seed
```

### 4. Запуск приложений

```bash
# Запустить все приложения одновременно (dev mode)
pnpm dev

# Или запустить отдельно:
pnpm --filter @shop/api dev      # API на http://localhost:3001
pnpm --filter @shop/web dev      # Web на http://localhost:3000
pnpm --filter @shop/admin dev    # Admin на http://localhost:3002
```

**Приложения будут доступны по адресам:**
- API: `http://localhost:3001`
- Web (клиенты): `http://localhost:3000`
- Admin Panel: `http://localhost:3002`

### 5. Production build

```bash
# Собрать все приложения
pnpm build

# Запустить в production
pnpm --filter @shop/api start
pnpm --filter @shop/web start
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - регистрация
- `POST /api/auth/login` - вход
- `GET /api/auth/me` - текущий пользователь

### Products
- `GET /api/products` - список товаров (с фильтрами)
- `GET /api/products/:id` - детали товара
- `POST /api/products` - создать (Admin)
- `PATCH /api/products/:id` - обновить (Admin)
- `DELETE /api/products/:id` - удалить (Admin)

### Categories
- `GET /api/categories` - список категорий
- `GET /api/categories/:id` - категория по ID
- `POST /api/categories` - создать (Admin)
- `PATCH /api/categories/:id` - обновить (Admin)
- `DELETE /api/categories/:id` - удалить (Admin)

### Cart
- `GET /api/cart` - корзина
- `POST /api/cart/items` - добавить товар
- `PATCH /api/cart/items/:itemId` - обновить количество
- `DELETE /api/cart/items/:itemId` - удалить товар
- `DELETE /api/cart` - очистить корзину

### Orders
- `POST /api/orders` - создать заказ
- `GET /api/orders` - список заказов
- `GET /api/orders/:id` - заказ по ID
- `PATCH /api/orders/:id/status` - обновить статус (Admin)

### Reviews
- `GET /api/reviews/product/:productId` - отзывы для товара
- `POST /api/reviews` - создать отзыв
- `PATCH /api/reviews/:id` - обновить отзыв
- `DELETE /api/reviews/:id` - удалить отзыв

### Wishlist
- `GET /api/wishlist` - список желаемого
- `POST /api/wishlist` - добавить товар
- `DELETE /api/wishlist/:id` - удалить товар

### Compare
- `GET /api/compare` - список сравнения
- `POST /api/compare` - добавить товар
- `DELETE /api/compare/:id` - удалить товар

### Admin
- `GET /api/admin/stats` - статистика для Dashboard (Admin)
- `POST /api/product-images` - загрузка изображений (Admin)
- `DELETE /api/product-images/:id` - удаление изображения (Admin)

Полная документация API: [apps/api/README.md](apps/api/README.md)

## 📊 База данных

### Модели:
- **User** - пользователи (CUSTOMER, ADMIN)
- **Product** - товары (с soft delete)
- **Category** - категории
- **ProductImage** - изображения товаров
- **ProductSpecification** - характеристики
- **Cart** - корзины (user_id или session_id)
- **CartItem** - товары в корзине
- **Order** - заказы (PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED)
- **OrderItem** - товары в заказе (с price_at_order)
- **Wishlist** - список желаемого
- **CompareList** - список сравнения
- **Review** - отзывы и рейтинги

### Seed данные:
- **Админ**: `admin@shop.com` / `admin123` (для входа в Admin Panel)
- **Клиент**: `customer@example.com` / `customer123` (для тестирования Web)
- **3 категории**: Смартфоны, Ноутбуки, Планшеты
- **10 товаров** с изображениями и характеристиками:
  - 4 смартфона (iPhone 15 Pro, Samsung S24 Ultra, VIVO X300, VIVO X300 Pro)
  - 3 ноутбука (MacBook Pro M3, ASUS ROG Strix G16, Dell XPS 15)
  - 3 планшета (iPad Air M2, iPad Pro M2, Samsung Galaxy Tab S9 Ultra)
- **39 изображений** (по 2-5 на каждый товар)
- **69 характеристик** товаров (процессор, память, экран и т.д.)
- **5 заказов** на общую сумму 3 134 950 ₸
- **3 отзыва** с рейтингом 5/5
- **2 товара** в избранном, **2 товара** в сравнении

## 🔧 Полезные команды

```bash
# Development
pnpm dev                  # Запустить все приложения
pnpm build                # Собрать все приложения
pnpm test                 # Запустить тесты
pnpm lint                 # Линтинг
pnpm format               # Форматирование кода

# Database
pnpm db:migrate           # Применить миграции
pnpm db:generate          # Сгенерировать Prisma Client
pnpm db:seed              # Заполнить тестовыми данными

# Docker
pnpm docker:up            # Запустить PostgreSQL
pnpm docker:down          # Остановить PostgreSQL

# Clean
pnpm clean                # Очистить node_modules и build
```

## 📝 Переменные окружения

### Backend (apps/api/.env)
```env
PORT=3001
HOST=0.0.0.0
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
DATABASE_URL="postgresql://shop_user:shop_pass@localhost:5432/shop?schema=public"
CORS_ORIGIN=http://localhost:3000
```

### Frontend (apps/web/.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Database (packages/db/.env)
```env
DATABASE_URL="postgresql://shop_user:shop_pass@localhost:5432/shop?schema=public"
```

## 🏗️ Архитектурные решения

1. **Монорепозиторий** - все приложения и пакеты в одном репозитории для удобства разработки
2. **Shared packages** - переиспользование типов и UI компонентов
3. **Soft delete** - товары не удаляются физически для сохранения истории заказов
4. **Guest carts** - поддержка корзин для неавторизованных пользователей через session_id cookies
5. **Price snapshot** - сохранение цены товара на момент заказа (price_at_order)
6. **JWT + Cookies** - JWT для авторизованных пользователей, cookies для гостевых корзин
7. **Validation** - Zod на backend, HTML5 validation на frontend

## 📚 Дополнительная документация

- [Backend API README](apps/api/README.md) - документация REST API
- [Frontend Web README](apps/web/README.md) - клиентское приложение
- [Admin Panel README](apps/admin/README.md) - административная панель

## 🤝 Вклад

Проект создан с помощью AI-ассистента Claude Code и находится в активной разработке.

## 📄 Лицензия

Приватный проект для демонстрационных целей.
