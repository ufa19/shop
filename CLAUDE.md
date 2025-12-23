# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an electronics e-commerce platform (интернет-магазин электроники) - a full-featured online store for selling electronics and tech products. The platform includes a public catalog, shopping cart, order management system, and administrative panel.

**Language**: The project specification and documentation are in Russian. Code comments and commit messages should also be in Russian.

**Current Status**: Production-ready MVP - Full implementation completed. The platform includes:
- Backend REST API with 50+ endpoints (Fastify + Prisma + PostgreSQL)
- Frontend client app with catalog, cart, checkout, orders, wishlist, compare (Next.js 14)
- Admin panel with dashboard, analytics, product/order management (Next.js 14 + Recharts)
- Database with 12 models, 10 products, 39 images, 69 specifications
- Complete authentication system (JWT + Zustand persistence)

## Architecture

### System Components

The platform is designed with three distinct user roles:

1. **Guest** (Гость) - Unauthenticated users
   - Browse catalog, view products, add to cart (localStorage), checkout

2. **Customer** (Покупатель) - Registered users
   - All guest features + order history, wishlist, reviews, saved profile data

3. **Admin** (Администратор) - Privileged users
   - Access admin panel, manage products/orders/categories, view statistics

### Data Model

Key entities (see spec.md FR-011 for complete schema):

- **Users** - Authentication, roles (guest/customer/admin)
- **Products** - Core product data with multiple images and specifications
- **Categories** - Hierarchical product categories (parent_id for nesting)
- **Orders** - User orders (nullable user_id for guest orders)
- **Cart** - Session-based or user-based shopping carts
- **Wishlist** - Saved products for registered users
- **Reviews** - Product ratings (1-5 stars) and comments
- **CompareList** - Side-by-side product comparison

### API Structure

REST API endpoints follow this pattern:

- `/api/products` - Product CRUD (public read, admin write)
- `/api/categories` - Category management
- `/api/orders` - Order creation and management
- `/api/cart` - Shopping cart operations
- `/api/auth/*` - Registration, login, logout
- `/api/users/me` - User profile
- `/api/wishlist` - Wishlist management (authenticated only)
- `/api/compare` - Product comparison
- `/api/products/:id/reviews` - Product reviews

Admin-only endpoints require authentication with `role: "admin"`.

## Development Workflow

### Custom Slash Commands

This project uses spec-driven development workflow via Claude Code commands:

- `/spec:specify` - Create specification for new feature
- `/spec:plan` - Create technical implementation plan from spec
- `/spec:tasks` - Generate task list from plan
- `/spec:implement` - Implement feature with TDD approach
- `/spec:start` - Full cycle from specification to implementation

### Git Workflow

**IMPORTANT**: All work must be committed to git after completion. Create meaningful commits in Russian with the standard format:

```
<summary of changes>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>
```

## Technical Priorities

### Must Have (P1) - MVP Features
- Database setup with all core entities
- REST API for products and categories
- Admin panel: product CRUD operations
- Public catalog with product browsing
- Shopping cart functionality
- Basic order checkout
- User authentication (register/login)
- Admin panel: order management

### Should Have (P2) - Extended Features
- Product search and filtering
- Customer profile/order history
- Wishlist functionality
- Product reviews and ratings
- Product comparison (up to 4 items)
- Category management in admin

### Non-Functional Requirements
- API response time < 500ms for 95% requests
- Password hashing (bcrypt or equivalent)
- SQL injection protection (use ORM/parameterized queries)
- XSS protection (sanitize user input)
- JWT or session-based auth
- Rate limiting (5 login attempts/minute)
- Responsive design (mobile, tablet, desktop)
- Pagination for all lists
- Form validation with clear error messages

## Key Implementation Notes

### Security Considerations
- Never store plain text passwords
- Use parameterized queries or ORM to prevent SQL injection
- Sanitize all user input to prevent XSS
- Implement rate limiting on auth endpoints
- HTTPS required in production
- Validate file uploads (type, size max 5MB)

### Image Handling
- Support JPEG, PNG, WebP formats
- Up to 5 images per product
- Max 5MB per file
- Implement automatic resize/compression
- Store in filesystem or cloud storage (AWS S3/Cloudinary)

### Cart Logic
- Registered users: save cart to database
- Guest users: localStorage/cookies with optional session_id
- Clear cart after successful order
- Display cart item count globally

### Order Flow
- Guest orders: store customer data directly in order (nullable user_id)
- Registered users: pre-fill form with saved profile data
- Order statuses: Новый → В обработке → Отправлен → Доставлен / Отменен
- Generate order confirmation with order number

### Database Access
The specification requires direct SQL access for observation and debugging (NFR-005). Ensure database is accessible for ad-hoc queries.

## Out of Scope

The following are explicitly NOT included in this project:
- Real payment processing (Stripe, PayPal)
- Email/SMS notifications
- Additional roles beyond admin/customer
- Data export (Excel/CSV)
- Analytics dashboards
- Live chat support
- Multi-language support
- Multiple currencies
- Loyalty programs
- Delivery tracking integration
- Recommendation engine
- SEO optimization
- PWA features
- Social login/sharing
