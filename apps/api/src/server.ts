import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { prisma } from '@shop/db';

// Import routes
import { productRoutes } from './routes/products';
import { productImageRoutes } from './routes/product-images';
import { categoryRoutes } from './routes/categories';
import { authRoutes } from './routes/auth';
import { cartRoutes } from './routes/cart';
import { orderRoutes } from './routes/orders';
import { reviewRoutes } from './routes/reviews';
import { wishlistRoutes } from './routes/wishlist';
import { compareRoutes } from './routes/compare';
import { userRoutes } from './routes/users';
import { adminStatsRoutes } from './routes/admin-stats';

export async function buildServer(): Promise<FastifyInstance> {
  const server = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // Register plugins
  await server.register(cors, {
    origin: [
      'http://localhost:3000',
      'http://localhost:3002',
    ],
    credentials: true,
  });

  await server.register(jwt, {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    sign: {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    },
  });

  await server.register(cookie, {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  });

  await server.register(multipart, {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB (для поддержки WebM видео)
    },
  });

  // Health check endpoint
  server.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register routes
  await server.register(authRoutes, { prefix: '/api/auth' });
  await server.register(productRoutes, { prefix: '/api/products' });
  await server.register(productImageRoutes, { prefix: '/api/products' });
  await server.register(categoryRoutes, { prefix: '/api/categories' });
  await server.register(cartRoutes, { prefix: '/api/cart' });
  await server.register(orderRoutes, { prefix: '/api/orders' });
  await server.register(reviewRoutes, { prefix: '/api/reviews' });
  await server.register(wishlistRoutes, { prefix: '/api/wishlist' });
  await server.register(compareRoutes, { prefix: '/api/compare' });
  await server.register(userRoutes, { prefix: '/api/users' });
  await server.register(adminStatsRoutes, { prefix: '/api/admin' });

  // Graceful shutdown
  const listeners = ['SIGINT', 'SIGTERM'];
  listeners.forEach((signal) => {
    process.on(signal, async () => {
      await server.close();
      await prisma.$disconnect();
      process.exit(0);
    });
  });

  return server;
}
