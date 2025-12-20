import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { JWTPayload } from '@shop/types';
import { validateBody } from '../utils/validation';
import { authenticate } from '../middleware/auth';

const createReviewSchema = z.object({
  product_id: z.string().uuid('Invalid product ID'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  comment: z.string().optional(),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().optional(),
});

export async function reviewRoutes(server: FastifyInstance) {
  // GET /api/reviews/product/:productId - Get reviews for a product
  server.get('/product/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };

    try {
      const reviews = await prisma.review.findMany({
        where: {
          product_id: productId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
      });

      // Calculate rating distribution and average
      const ratingDistribution = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      };

      let totalRating = 0;
      reviews.forEach((review) => {
        ratingDistribution[review.rating as 1 | 2 | 3 | 4 | 5]++;
        totalRating += review.rating;
      });

      const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

      return reply.code(200).send({
        success: true,
        data: {
          reviews,
          total: reviews.length,
          averageRating: Number(averageRating.toFixed(1)),
          ratingDistribution,
        },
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

  // POST /api/reviews - Create a review (Authenticated users only)
  server.post('/', { preHandler: authenticate }, async (request, reply) => {
    const data = validateBody(createReviewSchema, request.body, reply);
    if (!data) return;

    const { product_id, rating, comment } = data;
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

      // Check if user already reviewed this product
      const existingReview = await prisma.review.findUnique({
        where: {
          user_id_product_id: {
            user_id: user.userId,
            product_id,
          },
        },
      });

      if (existingReview) {
        return reply.code(409).send({
          success: false,
          error: {
            message: 'You have already reviewed this product',
            statusCode: 409,
          },
        });
      }

      const review = await prisma.review.create({
        data: {
          user_id: user.userId,
          product_id,
          rating,
          comment,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return reply.code(201).send({
        success: true,
        data: review,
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

  // PATCH /api/reviews/:id - Update a review
  server.patch('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = validateBody(updateReviewSchema, request.body, reply);
    if (!data) return;

    const user = request.user as JWTPayload;

    try {
      // Verify review exists and belongs to user
      const existingReview = await prisma.review.findUnique({
        where: { id },
      });

      if (!existingReview) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Review not found',
            statusCode: 404,
          },
        });
      }

      if (existingReview.user_id !== user.userId) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden - You can only update your own reviews',
            statusCode: 403,
          },
        });
      }

      const review = await prisma.review.update({
        where: { id },
        data: {
          rating: data.rating,
          comment: data.comment,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return reply.code(200).send({
        success: true,
        data: review,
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

  // DELETE /api/reviews/:id - Delete a review
  server.delete('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = request.user as JWTPayload;

    try {
      // Verify review exists and belongs to user
      const existingReview = await prisma.review.findUnique({
        where: { id },
      });

      if (!existingReview) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Review not found',
            statusCode: 404,
          },
        });
      }

      if (existingReview.user_id !== user.userId && user.role !== 'ADMIN') {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden - You can only delete your own reviews',
            statusCode: 403,
          },
        });
      }

      await prisma.review.delete({
        where: { id },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Review deleted successfully' },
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
