import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { JWTPayload } from '@shop/types';
import { validateBody } from '../utils/validation';
import { authenticate } from '../middleware/auth';

const addToWishlistSchema = z.object({
  product_id: z.string().uuid('Invalid product ID'),
});

export async function wishlistRoutes(server: FastifyInstance) {
  // GET /api/wishlist - Get user's wishlist
  server.get('/', { preHandler: authenticate }, async (request, reply) => {
    try {
      const user = request.user as JWTPayload;

      const wishlistItems = await prisma.wishlist.findMany({
        where: {
          user_id: user.userId,
        },
        include: {
          product: {
            include: {
              images: {
                where: { is_primary: true },
                take: 1,
              },
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      return reply.code(200).send({
        success: true,
        data: wishlistItems,
      });
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500,
        },
      });
    }
  });

  // POST /api/wishlist - Add product to wishlist
  server.post('/', { preHandler: authenticate }, async (request, reply) => {
    const data = validateBody(addToWishlistSchema, request.body, reply);
    if (!data) return;

    const { product_id } = data;
    const user = request.user as JWTPayload;

    try {
      // Verify product exists
      const product = await prisma.product.findFirst({
        where: { id: product_id, is_deleted: false },
      });

      if (!product) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Product not found',
            statusCode: 404,
          },
        });
      }

      // Check if already in wishlist
      const existing = await prisma.wishlist.findUnique({
        where: {
          user_id_product_id: {
            user_id: user.userId,
            product_id,
          },
        },
      });

      if (existing) {
        return reply.code(409).send({
          success: false,
          error: {
            message: 'Product already in wishlist',
            statusCode: 409,
          },
        });
      }

      const wishlistItem = await prisma.wishlist.create({
        data: {
          user_id: user.userId,
          product_id,
        },
        include: {
          product: {
            include: {
              images: {
                where: { is_primary: true },
                take: 1,
              },
            },
          },
        },
      });

      return reply.code(201).send({
        success: true,
        data: wishlistItem,
      });
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500,
        },
      });
    }
  });

  // DELETE /api/wishlist/:id - Remove from wishlist
  server.delete('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.user as JWTPayload;

    try {
      // Verify wishlist item exists and belongs to user
      const wishlistItem = await prisma.wishlist.findUnique({
        where: { id },
      });

      if (!wishlistItem) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Wishlist item not found',
            statusCode: 404,
          },
        });
      }

      if (wishlistItem.user_id !== user.userId) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden',
            statusCode: 403,
          },
        });
      }

      await prisma.wishlist.delete({
        where: { id },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Product removed from wishlist' },
      });
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500,
        },
      });
    }
  });

  // DELETE /api/wishlist/product/:productId - Remove by product ID
  server.delete('/product/:productId', { preHandler: authenticate }, async (request, reply) => {
    const { productId } = request.params as { productId: string };
    const user = request.user as JWTPayload;

    try {
      await prisma.wishlist.delete({
        where: {
          user_id_product_id: {
            user_id: user.userId,
            product_id: productId,
          },
        },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Product removed from wishlist' },
      });
    } catch (error) {
      server.log.error(error);
      return reply.code(500).send({
        success: false,
        error: {
          message: 'Internal server error',
          statusCode: 500,
        },
      });
    }
  });
}
