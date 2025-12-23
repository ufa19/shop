# Shop API

REST API для платформы интернет-магазина электроники.

## Запуск

```bash
# Development
pnpm dev

# Production build
pnpm build
pnpm start
```

API будет доступен по адресу: `http://localhost:3001`

## Аутентификация

API использует JWT токены для аутентификации. После регистрации или логина вы получите токен, который нужно передавать в заголовке:

```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Authentication

#### POST /api/auth/register
Регистрация нового пользователя
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### POST /api/auth/login
Вход в систему
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Получить данные текущего пользователя (требует аутентификации)

### Products

#### GET /api/products
Получить список продуктов с фильтрацией и пагинацией

Query параметры:
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `category_id` (uuid)
- `search` (string)
- `min_price` (number)
- `max_price` (number)
- `sort_by` (price_asc | price_desc | name_asc | name_desc | created_at_desc)

#### GET /api/products/:id
Получить продукт по ID

#### POST /api/products (Admin only)
Создать новый продукт
```json
{
  "name": "MacBook Pro 16",
  "description": "Powerful laptop for professionals",
  "price": 2499.99,
  "stock_quantity": 15,
  "category_id": "uuid",
  "images": [
    {
      "url": "/images/macbook.jpg",
      "alt_text": "MacBook Pro",
      "is_primary": true
    }
  ],
  "specifications": [
    {
      "key": "Processor",
      "value": "Apple M3 Pro"
    }
  ]
}
```

#### PATCH /api/products/:id (Admin only)
Обновить продукт

#### DELETE /api/products/:id (Admin only)
Удалить продукт (soft delete)

### Categories

#### GET /api/categories
Получить все категории

#### GET /api/categories/:id
Получить категорию по ID

#### POST /api/categories (Admin only)
Создать категорию

#### PATCH /api/categories/:id (Admin only)
Обновить категорию

#### DELETE /api/categories/:id (Admin only)
Удалить категорию

### Cart

#### GET /api/cart
Получить корзину (работает для авторизованных и гостей)

#### POST /api/cart/items
Добавить товар в корзину
```json
{
  "product_id": "uuid",
  "quantity": 2
}
```

#### PATCH /api/cart/items/:itemId
Обновить количество товара в корзине
```json
{
  "quantity": 3
}
```

#### DELETE /api/cart/items/:itemId
Удалить товар из корзины

#### DELETE /api/cart
Очистить корзину

### Orders

#### POST /api/orders
Создать заказ из корзины
```json
{
  "delivery_address": "Москва, ул. Примерная, д. 10, кв. 25"
}
```

#### GET /api/orders
Получить список заказов (пользователи видят только свои, админы - все)

Query параметры:
- `page` (number)
- `limit` (number)
- `status` (PENDING | PROCESSING | SHIPPED | DELIVERED | CANCELLED)
- `user_id` (uuid, только для админов)

#### GET /api/orders/:id
Получить заказ по ID

#### PATCH /api/orders/:id/status (Admin only)
Обновить статус заказа
```json
{
  "status": "SHIPPED"
}
```

### Reviews

#### GET /api/reviews/product/:productId
Получить отзывы для продукта

#### POST /api/reviews (требует аутентификации)
Создать отзыв
```json
{
  "product_id": "uuid",
  "rating": 5,
  "comment": "Excellent product!"
}
```

#### PATCH /api/reviews/:id
Обновить свой отзыв

#### DELETE /api/reviews/:id
Удалить свой отзыв

### Wishlist

#### GET /api/wishlist (требует аутентификации)
Получить список желаемого

#### POST /api/wishlist (требует аутентификации)
Добавить товар в список желаемого
```json
{
  "product_id": "uuid"
}
```

#### DELETE /api/wishlist/:id
Удалить из списка желаемого

#### DELETE /api/wishlist/product/:productId
Удалить по ID продукта

### Compare List

#### GET /api/compare (требует аутентификации)
Получить список сравнения (макс. 4 товара)

#### POST /api/compare (требует аутентификации)
Добавить товар в список сравнения
```json
{
  "product_id": "uuid"
}
```

#### DELETE /api/compare/:id
Удалить из списка сравнения

#### DELETE /api/compare
Очистить список сравнения

### Product Images

#### POST /api/product-images (Admin only)
Загрузить изображение или видео для товара

Поддерживаемые форматы:
- Изображения: JPEG, PNG, WebP (макс. 5MB)
- Видео: WebM, MP4 (макс. 50MB)

Multipart form data:
- `file` - файл изображения/видео
- `product_id` - UUID товара
- `alt_text` - альтернативный текст (опционально)
- `is_primary` - основное изображение (boolean)

#### DELETE /api/product-images/:id (Admin only)
Удалить изображение товара

### Admin Statistics

#### GET /api/admin/stats (Admin only)
Получить статистику для Dashboard

Возвращает:
- `overview` - общая статистика (заказы, выручка, пользователи, товары)
- `ordersByStatus` - распределение заказов по статусам
- `salesByDay` - продажи за последние 30 дней (дата, выручка, количество заказов)
- `topProducts` - топ-10 товаров по количеству продаж
- `recentOrders` - последние 10 заказов с деталями

### Users

#### GET /api/users/me (требует аутентификации)
Получить профиль текущего пользователя

#### PATCH /api/users/me (требует аутентификации)
Обновить профиль
```json
{
  "name": "John Doe",
  "email": "newemail@example.com"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "statusCode": 400,
    "errors": [
      {
        "field": "email",
        "message": "Invalid email address"
      }
    ]
  }
}
```

## Status Codes

- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error
