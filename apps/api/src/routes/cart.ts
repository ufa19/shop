import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { validateBody } from '../utils/validation';
import { optionalAuth } from '../middleware/auth';
import { getUserIdOrSessionId } from '../utils/session';
import { JWTPayload } from '@shop/types';

const addToCartSchema = z.object({
  product_id: z.string().uuid('Invalid product ID'),
  quantity: z.number().int().positive('Quantity must be positive'),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive('Quantity must be positive'),
});

export async function cartRoutes(server: FastifyInstance) {
  // GET /api/cart - Get user's cart
  server.get('/', { preHandler: optionalAuth }, async (request, reply) => {
    try {
      let { userId, sessionId } = getUserIdOrSessionId(request, reply);

      // Verify user exists if userId is provided
      if (userId) {
        const userExists = await prisma.user.findUnique({
          where: { id: userId },
        });
        if (!userExists) {
          // User no longer exists, clear userId and use only sessionId
          userId = undefined;
        }
      }

      // Find or create cart
      let cart = await prisma.cart.findFirst({
        where: userId ? { user_id: userId } : { session_id: sessionId },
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

      if (!cart) {
        cart = await prisma.cart.create({
          data: {
            user_id: userId,
            session_id: sessionId,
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
      }

      // Calculate total
      const total = cart.items.reduce((sum, item) => {
        return sum + Number(item.product.price) * item.quantity;
      }, 0);

      return reply.code(200).send({
        success: true,
        data: {
          cart: {
            ...cart,
            total,
          },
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

  // POST /api/cart/items - Add item to cart
  server.post('/items', { preHandler: optionalAuth }, async (request, reply) => {
    const data = validateBody(addToCartSchema, request.body, reply);
    if (!data) return;

    const { product_id, quantity } = data;

    try {
      let { userId, sessionId } = getUserIdOrSessionId(request, reply);

      // Verify user exists if userId is provided
      if (userId) {
        const userExists = await prisma.user.findUnique({
          where: { id: userId },
        });
        if (!userExists) {
          // User no longer exists, clear userId and use only sessionId
          userId = undefined;
        }
      }

      // Verify product exists and has stock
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

      if (product.stock_quantity < quantity) {
        return reply.code(400).send({
          success: false,
          error: {
            message: `Insufficient stock. Only ${product.stock_quantity} items available`,
            statusCode: 400,
          },
        });
      }

      // Find or create cart
      let cart = await prisma.cart.findFirst({
        where: userId ? { user_id: userId } : { session_id: sessionId },
      });

      if (!cart) {
        cart = await prisma.cart.create({
          data: {
            user_id: userId,
            session_id: sessionId,
          },
        });
      }

      // Check if item already exists in cart
      const existingItem = await prisma.cartItem.findUnique({
        where: {
          cart_id_product_id: {
            cart_id: cart.id,
            product_id,
          },
        },
      });

      let cartItem;
      if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity;

        if (product.stock_quantity < newQuantity) {
          return reply.code(400).send({
            success: false,
            error: {
              message: `Insufficient stock. Only ${product.stock_quantity} items available`,
              statusCode: 400,
            },
          });
        }

        cartItem = await prisma.cartItem.update({
          where: {
            cart_id_product_id: {
              cart_id: cart.id,
              product_id,
            },
          },
          data: {
            quantity: newQuantity,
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
      } else {
        // Create new cart item
        cartItem = await prisma.cartItem.create({
          data: {
            cart_id: cart.id,
            product_id,
            quantity,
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
      }

      return reply.code(200).send({
        success: true,
        data: cartItem,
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

  // PATCH /api/cart/items/:itemId - Update cart item quantity
  server.patch('/items/:itemId', { preHandler: optionalAuth }, async (request, reply) => {
    const { itemId } = request.params as { itemId: string };
    const data = validateBody(updateCartItemSchema, request.body, reply);
    if (!data) return;

    const { quantity } = data;

    try {
      const { userId, sessionId } = getUserIdOrSessionId(request, reply);

      // Find cart item and verify ownership
      const cartItem = await prisma.cartItem.findUnique({
        where: { id: itemId },
        include: {
          cart: true,
          product: true,
        },
      });

      if (!cartItem) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Cart item not found',
            statusCode: 404,
          },
        });
      }

      // Verify ownership
      const isOwner = userId
        ? cartItem.cart.user_id === userId
        : cartItem.cart.session_id === sessionId;

      if (!isOwner) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden',
            statusCode: 403,
          },
        });
      }

      // Check stock
      if (cartItem.product.stock_quantity < quantity) {
        return reply.code(400).send({
          success: false,
          error: {
            message: `Insufficient stock. Only ${cartItem.product.stock_quantity} items available`,
            statusCode: 400,
          },
        });
      }

      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity },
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

      return reply.code(200).send({
        success: true,
        data: updatedItem,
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

  // DELETE /api/cart/items/:itemId - Remove item from cart
  server.delete('/items/:itemId', { preHandler: optionalAuth }, async (request, reply) => {
    const { itemId } = request.params as { itemId: string };

    try {
      const { userId, sessionId } = getUserIdOrSessionId(request, reply);

      // Find cart item and verify ownership
      const cartItem = await prisma.cartItem.findUnique({
        where: { id: itemId },
        include: {
          cart: true,
        },
      });

      if (!cartItem) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'Cart item not found',
            statusCode: 404,
          },
        });
      }

      // Verify ownership
      const isOwner = userId
        ? cartItem.cart.user_id === userId
        : cartItem.cart.session_id === sessionId;

      if (!isOwner) {
        return reply.code(403).send({
          success: false,
          error: {
            message: 'Forbidden',
            statusCode: 403,
          },
        });
      }

      await prisma.cartItem.delete({
        where: { id: itemId },
      });

      return reply.code(200).send({
        success: true,
        data: { message: 'Item removed from cart' },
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

  // DELETE /api/cart - Clear cart
  server.delete('/', { preHandler: optionalAuth }, async (request, reply) => {
    try {
      const { userId, sessionId } = getUserIdOrSessionId(request, reply);

      const cart = await prisma.cart.findFirst({
        where: userId ? { user_id: userId } : { session_id: sessionId },
      });

      if (cart) {
        await prisma.cartItem.deleteMany({
          where: { cart_id: cart.id },
        });
      }

      return reply.code(200).send({
        success: true,
        data: { message: 'Cart cleared' },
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
