import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma, Prisma, OrderStatus } from '@shop/db';
import { JWTPayload } from '@shop/types';
import { validateBody, validateQuery } from '../utils/validation';
import { authenticate, requireAdmin, optionalAuth } from '../middleware/auth';
import { getUserIdOrSessionId } from '../utils/session';

const createOrderSchema = z.object({
  delivery_address: z.string().min(10, 'Delivery address must be at least 10 characters'),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

const getOrdersQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 20)),
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
  user_id: z.string().uuid().optional(),
});

export async function orderRoutes(server: FastifyInstance) {
  // POST /api/orders - Create order from cart
  server.post('/', { preHandler: optionalAuth }, async (request, reply) => {
    const data = validateBody(createOrderSchema, request.body, reply);
    if (!data) return;

    const { delivery_address } = data;

    try {
      const { userId, sessionId } = getUserIdOrSessionId(request, reply);

      // Find user's cart
      const cart = await prisma.cart.findFirst({
        where: userId ? { user_id: userId } : { session_id: sessionId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        return reply.code(400).send({
          success: false,
          error: {
            message: 'Cart is empty',
            statusCode: 400,
          },
        });
      }

      // Verify stock availability for all items
      for (const item of cart.items) {
        if (item.product.stock_quantity < item.quantity) {
          return reply.code(400).send({
            success: false,
            error: {
              message: `Insufficient stock for ${item.product.name}. Only ${item.product.stock_quantity} available`,
              statusCode: 400,
            },
          });
        }
      }

      // Calculate total
      const total_amount = cart.items.reduce((sum, item) => {
        return sum + Number(item.product.price) * item.quantity;
      }, 0);

      // Create order and order items in a transaction
      const order = await prisma.$transaction(async (tx) => {
        // Create order
        const newOrder = await tx.order.create({
          data: {
            user_id: userId,
            status: 'PENDING',
            total_amount,
            delivery_address,
            items: {
              create: cart.items.map((item) => ({
                product_id: item.product_id,
                quantity: item.quantity,
                price_at_order: item.product.price,
              })),
            },
          },
          include: {
            items: {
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
            },
          },
        });

        // Update stock quantities
        for (const item of cart.items) {
          await tx.product.update({
            where: { id: item.product_id },
            data: {
              stock_quantity: {
                decrement: item.quantity,
              },
            },
          });
        }

        // Clear cart
        await tx.cartItem.deleteMany({
          where: { cart_id: cart.id },
        });

        return newOrder;
      });

      return reply.code(201).send({
        success: true,
        data: order,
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

  // GET /api/orders - Get orders (filtered by user or admin view all)
  server.get('/', { preHandler: optionalAuth }, async (request, reply) => {
    const query = validateQuery(getOrdersQuerySchema, request.query, reply);
    if (!query) return;

    const { page, limit, status, user_id } = query as any;

    try {
      const user = request.user as JWTPayload | undefined;

      // Build where clause
      const where: Prisma.OrderWhereInput = {};

      // Non-admin users can only see their own orders
      if (!user || user.role !== 'ADMIN') {
        if (!user) {
          return reply.code(401).send({
            success: false,
            error: {
              message: 'Authentication required to view orders',
              statusCode: 401,
            },
          });
        }
        where.user_id = user.userId;
      } else if (user_id) {
        // Admin can filter by user_id
        where.user_id = user_id;
      }

      if (status) {
        where.status = status;
      }

      // Get total count
      const total = await prisma.order.count({ where });

      // Get orders
      const orders = await prisma.order.findMany({
        where,
        include: {
          items: {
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
          },
        },
        orderBy: {
          created_at: 'desc',
        },
        skip: (page - 1) * limit,
        take: limit,
      });

      return reply.code(200).send({
        success: true,
        data: {
          orders,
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

  // GET /api/orders/:id - Get order by ID
  server.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };

    try {
      const user = request.user as JWTPayload;

      const order = await prisma.order.findUnique({
        where: { id },
        include: {
          items: {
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
          },
        },
      });

      if (!order) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Order not found',
            statusCode: 404,
          },
        });
      }

      // Verify ownership (non-admin can only see their own orders)
      if (user.role !== 'ADMIN' && order.user_id !== user.userId) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden',
            statusCode: 403,
          },
        });
      }

      return reply.code(200).send({
        success: true,
        data: order,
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

  // PATCH /api/orders/:id/status - Update order status (Admin only)
  server.patch('/:id/status', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const data = validateBody(updateOrderStatusSchema, request.body, reply);
    if (!data) return;

    const { status } = data;

    try {
      const order = await prisma.order.update({
        where: { id },
        data: { status: status as OrderStatus },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      return reply.code(200).send({
        success: true,
        data: order,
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
