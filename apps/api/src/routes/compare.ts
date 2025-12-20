import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { JWTPayload } from '@shop/types';
import { validateBody } from '../utils/validation';
import { authenticate } from '../middleware/auth';

const addToCompareSchema = z.object({
  product_id: z.string().uuid('Invalid product ID'),
});

export async function compareRoutes(server: FastifyInstance) {
  // GET /api/compare - Get user's compare list
  server.get('/', { preHandler: authenticate }, async (request, reply) => {
    try {
      const user = request.user as JWTPayload;

      const compareItems = await prisma.compareList.findMany({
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
              specifications: true,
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
        data: compareItems,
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

  // POST /api/compare - Add product to compare list
  server.post('/', { preHandler: authenticate }, async (request, reply) => {
    const data = validateBody(addToCompareSchema, request.body, reply);
    if (!data) return;

    const { product_id } = data;
    const user = request.user as JWTPayload;

    try {
      // Verify user exists
      const userExists = await prisma.user.findUnique({
        where: { id: user.userId },
      });

      if (!userExists) {
        return reply.code(401).send({
          success: false,
          error: {
            message: 'User not found. Please log in again',
            statusCode: 401,
          },
        });
      }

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

      // Check if already in compare list
      const existing = await prisma.compareList.findUnique({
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
            message: 'Product already in compare list',
            statusCode: 409,
          },
        });
      }

      // Limit compare list to 4 products
      const count = await prisma.compareList.count({
        where: { user_id: user.userId },
      });

      if (count >= 4) {
        return reply.code(400).send({
          success: false,
          error: {
            message: 'Compare list is full. Maximum 4 products allowed',
            statusCode: 400,
          },
        });
      }

      const compareItem = await prisma.compareList.create({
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
              specifications: true,
            },
          },
        },
      });

      return reply.code(201).send({
        success: true,
        data: compareItem,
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

  // DELETE /api/compare/:id - Remove from compare list
  server.delete('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.user as JWTPayload;

    try {
      // Verify compare item exists and belongs to user
      const compareItem = await prisma.compareList.findUnique({
        where: { id },
      });

      if (!compareItem) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Compare item not found',
            statusCode: 404,
          },
        });
      }

      if (compareItem.user_id !== user.userId) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden',
            statusCode: 403,
          },
        });
      }

      await prisma.compareList.delete({
        where: { id },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Product removed from compare list' },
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

  // DELETE /api/compare - Clear compare list
  server.delete('/', { preHandler: authenticate }, async (request, reply) => {
    try {
      const user = request.user as JWTPayload;

      await prisma.compareList.deleteMany({
        where: { user_id: user.userId },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Compare list cleared' },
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
