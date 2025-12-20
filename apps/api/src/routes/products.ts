import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma, Prisma } from '@shop/db';
import { GetProductsQuery } from '@shop/types';
import { validateBody, validateQuery } from '../utils/validation';
import { requireAdmin } from '../middleware/auth';

const createProductSchema = z.object({
  name: z.string().min(2, 'Product name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be positive'),
  stock_quantity: z.number().int().min(0, 'Stock quantity must be non-negative'),
  category_id: z.string().uuid('Invalid category ID'),
  images: z
    .array(
      z.object({
        url: z.string().url('Invalid image URL'),
        alt_text: z.string().optional(),
        is_primary: z.boolean(),
      })
    )
    .optional(),
  specifications: z
    .array(
      z.object({
        key: z.string().min(1, 'Specification key is required'),
        value: z.string().min(1, 'Specification value is required'),
      })
    )
    .optional(),
});

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  category_id: z.string().uuid().optional(),
});

const getProductsQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
  category_id: z.string().uuid().optional(),
  search: z.string().optional(),
  min_price: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  max_price: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  sort_by: z
    .enum(['price_asc', 'price_desc', 'name_asc', 'name_desc', 'created_at_desc'])
    .optional()
    .default('created_at_desc'),
});

export async function productRoutes(server: FastifyInstance) {
  // GET /api/products - Get products with filters and pagination
  server.get('/', async (request, reply) => {
    const query = validateQuery(getProductsQuerySchema, request.query, reply);
    if (!query) return;

    const { page, limit, category_id, search, min_price, max_price, sort_by } =
      query as GetProductsQuery & { page: number; limit: number };

    try {
      // Build where clause
      const where: Prisma.ProductWhereInput = {
        is_deleted: false,
      };

      if (category_id) {
        where.category_id = category_id;
      }

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (min_price !== undefined || max_price !== undefined) {
        where.price = {};
        if (min_price !== undefined) {
          where.price.gte = min_price;
        }
        if (max_price !== undefined) {
          where.price.lte = max_price;
        }
      }

      // Build orderBy clause
      let orderBy: Prisma.ProductOrderByWithRelationInput = { created_at: 'desc' };

      switch (sort_by) {
        case 'price_asc':
          orderBy = { price: 'asc' };
          break;
        case 'price_desc':
          orderBy = { price: 'desc' };
          break;
        case 'name_asc':
          orderBy = { name: 'asc' };
          break;
        case 'name_desc':
          orderBy = { name: 'desc' };
          break;
      }

      // Get total count
      const total = await prisma.product.count({ where });

      // Get products
      const products = await prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
          images: {
            orderBy: [{ is_primary: 'desc' }, { created_at: 'asc' }],
          },
          specifications: true,
          reviews: {
            select: {
              rating: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      });

      // Calculate average rating for each product
      const productsWithDetails = products.map((product) => {
        const { reviews, ...productData } = product;
        const averageRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : undefined;

        return {
          ...productData,
          averageRating: averageRating ? Number(averageRating.toFixed(1)) : undefined,
          reviewCount: reviews.length,
        };
      });

      return reply.code(200).send({
        success: true,
        data: {
          products: productsWithDetails,
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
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

  // GET /api/products/:id - Get product by ID
  server.get('/:id', async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const product = await prisma.product.findFirst({
        where: { id, is_deleted: false },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
          images: {
            orderBy: [{ is_primary: 'desc' }, { created_at: 'asc' }],
          },
          specifications: true,
          reviews: {
            select: {
              rating: true,
            },
          },
        },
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

      // Calculate average rating
      const { reviews, ...productData } = product;
      const averageRating =
        reviews.length > 0
          ? reviews.reduce((sum: number, r) => sum + r.rating, 0) / reviews.length
          : undefined;

      return reply.code(200).send({
        success: true,
        data: {
          ...productData,
          averageRating: averageRating ? Number(averageRating.toFixed(1)) : undefined,
          reviewCount: reviews.length,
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

  // POST /api/products - Create product (Admin only)
  server.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const data = validateBody(createProductSchema, request.body, reply);
    if (!data) return;

    try {
      // Verify category exists
      const category = await prisma.category.findUnique({
        where: { id: data.category_id },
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

      const product = await prisma.product.create({
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          stock_quantity: data.stock_quantity,
          category_id: data.category_id,
          images: data.images
            ? {
                create: data.images,
              }
            : undefined,
          specifications: data.specifications
            ? {
                create: data.specifications,
              }
            : undefined,
        },
        include: {
          category: true,
          images: true,
          specifications: true,
        },
      });

      return reply.code(201).send({
        success: true,
        data: product,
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

  // PATCH /api/products/:id - Update product (Admin only)
  server.patch('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = validateBody(updateProductSchema, request.body, reply);
    if (!data) return;

    try {
      // Verify product exists
      const existingProduct = await prisma.product.findFirst({
        where: { id, is_deleted: false },
      });

      if (!existingProduct) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Product not found',
            statusCode: 404,
          },
        });
      }

      // If category_id is being updated, verify it exists
      if (data.category_id) {
        const category = await prisma.category.findUnique({
          where: { id: data.category_id },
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
      }

      const product = await prisma.product.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
          stock_quantity: data.stock_quantity,
          category_id: data.category_id,
        },
        include: {
          category: true,
          images: true,
          specifications: true,
        },
      });

      return reply.code(200).send({
        success: true,
        data: product,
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

  // DELETE /api/products/:id - Soft delete product (Admin only)
  server.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const product = await prisma.product.update({
        where: { id },
        data: {
          is_deleted: true,
        },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Product deleted successfully', product },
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
