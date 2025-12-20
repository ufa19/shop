# TechShop - Web Application

E-commerce веб-приложение на Next.js 14 для интернет-магазина электроники.

## Технологии

- **Next.js 14** - React framework с App Router
- **TypeScript** - типизация
- **Tailwind CSS** - стилизация
- **TanStack Query** - управление серверным состоянием
- **Zustand** - управление клиентским состоянием
- **Axios** - HTTP клиент

## Запуск

```bash
# Development mode
pnpm dev

# Production build
pnpm build
pnpm start
```

Приложение будет доступно по адресу: `http://localhost:3000`

## Переменные окружения

Создайте файл `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Структура приложения

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Главная страница
│   ├── products/          # Страницы каталога
│   ├── cart/              # Корзина
│   ├── auth/              # Авторизация и регистрация
│   └── layout.tsx         # Root layout
├── components/            # React компоненты
│   ├── layout/           # Header, Footer
│   └── providers.tsx     # React Query Provider
├── lib/                  # Утилиты и API клиенты
│   ├── api-client.ts    # Axios instance
│   └── api/             # API методы
│       ├── products.ts
│       ├── auth.ts
│       └── cart.ts
├── store/               # Zustand stores
│   ├── auth.ts         # Аутентификация
│   └── cart.ts         # Корзина
└── hooks/              # Custom React hooks

## Основные функции

### Реализовано:

- ✅ **Главная страница** - Hero section, категории, features
- ✅ **Каталог товаров** (`/products`)
  - Список товаров с пагинацией
  - Фильтрация по категориям
  - Поиск
  - Сортировка (по цене, названию, дате)
  - Отображение рейтинга и количества отзывов
- ✅ **Страница товара** (`/products/[id]`)
  - Детальная информация
  - Галерея изображений
  - Характеристики
  - Добавление в корзину
  - Выбор количества
- ✅ **Корзина** (`/cart`)
  - Список товаров в корзине
  - Изменение количества
  - Удаление товаров
  - Расчет итоговой суммы
  - Поддержка гостевой корзины (через cookies)
- ✅ **Аутентификация**
  - Регистрация (`/auth/register`)
  - Вход (`/auth/login`)
  - JWT токены
  - Сохранение состояния в localStorage
- ✅ **Навигация**
  - Header с меню и иконками
  - Footer с ссылками
  - Индикатор количества товаров в корзине
  - Адаптивный дизайн

### Дополнительные страницы (для реализации):

- `/checkout` - Оформление заказа
- `/orders` - История заказов
- `/wishlist` - Список желаемого
- `/compare` - Сравнение товаров
- `/profile` - Профиль пользователя
- `/search` - Расширенный поиск

## API Integration

Приложение использует REST API из `@shop/api` через axios client:

- Автоматическое добавление JWT токена к запросам
- Обработка ошибок авторизации (401)
- Поддержка cookies для гостевых корзин
- React Query для кэширования и оптимистичных обновлений

## Стейт менеджмент

### Zustand Stores:

**Auth Store** (`useAuthStore`):
- `user` - данные пользователя
- `token` - JWT токен
- `setAuth()` - установка аутентификации
- `clearAuth()` - выход

**Cart Store** (`useCartStore`):
- `cartCount` - количество товаров
- `setCartCount()` - обновление счетчика
- `incrementCart()` / `decrementCart()` - изменение счетчика

### React Query:

- Кэширование запросов к API
- Автоматическая повторная валидация
- Оптимистичные обновления
- Управление загрузкой и ошибками

## UI Components

Использует компоненты из `@shop/ui`:
- Button
- Card (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter)
- Input

Все компоненты стилизованы с Tailwind CSS и поддерживают темную тему.

## Запланированные улучшения

- [ ] Server-side rendering для SEO
- [ ] Оптимизация изображений (Next.js Image)
- [ ] PWA функциональность
- [ ] Internationalization (i18n)
- [ ] Accessibility (a11y) улучшения
- [ ] E2E тесты с Playwright
