import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { validateBody } from '../utils/validation';
import { requireAdmin } from '../middleware/auth';

const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters'),
  description: z.string().optional(),
});

const updateCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters').optional(),
  description: z.string().optional(),
});

export async function categoryRoutes(server: FastifyInstance) {
  // GET /api/categories - Get all categories
  server.get('/', async (request, reply) => {
    try {
      const categories = await prisma.category.findMany({
        orderBy: {
          name: 'asc',
        },
      });

      return reply.code(200).send({
        success: true,
        data: categories,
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

  // GET /api/categories/:id - Get category by ID
  server.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              products: {
                where: { is_deleted: false },
              },
            },
          },
        },
      });

      if (!category) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Category not found',
            statusCode: 404,
          },
        });
      }

      return reply.code(200).send({
        success: true,
        data: {
          ...category,
          productCount: category._count.products,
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

  // POST /api/categories - Create category (Admin only)
  server.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const data = validateBody(createCategorySchema, request.body, reply);
    if (!data) return;

    try {
      const category = await prisma.category.create({
        data: {
          name: data.name,
          description: data.description,
        },
      });

      return reply.code(201).send({
        success: true,
        data: category,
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

  // PATCH /api/categories/:id - Update category (Admin only)
  server.patch('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = validateBody(updateCategorySchema, request.body, reply);
    if (!data) return;

    try {
      const category = await prisma.category.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
        },
      });

      return reply.code(200).send({
        success: true,
        data: category,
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

  // DELETE /api/categories/:id - Delete category (Admin only)
  server.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      // Check if category has products
      const productsCount = await prisma.product.count({
        where: {
          category_id: id,
          is_deleted: false,
        },
      });

      if (productsCount > 0) {
        return reply.code(400).send({
          success: false,
          error: {
            message: `Cannot delete category with ${productsCount} active products`,
            statusCode: 400,
          },
        });
      }

      await prisma.category.delete({
        where: { id },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Category deleted successfully' },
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
