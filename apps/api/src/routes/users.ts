import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@shop/db';
import { JWTPayload } from '@shop/types';
import { validateBody } from '../utils/validation';
import { authenticate } from '../middleware/auth';

const updateUserSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
});

export async function userRoutes(server: FastifyInstance) {
  // GET /api/users/me - Get current user profile
  server.get('/me', { preHandler: authenticate }, async (request, reply) => {
    try {
      const { userId } = request.user as JWTPayload;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          created_at: true,
          updated_at: true,
        },
      });

      if (!user) {
        return reply.code(404).send({
          success: false,
          error: {
            message: 'User not found',
            statusCode: 404,
          },
        });
      }

      return reply.code(200).send({
        success: true,
        data: user,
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

  // PATCH /api/users/me - Update current user profile
  server.patch('/me', { preHandler: authenticate }, async (request, reply) => {
    const data = validateBody(updateUserSchema, request.body, reply);
    if (!data) return;

    const { userId } = request.user as JWTPayload;

    try {
      // If email is being updated, check if it's already taken
      if (data.email) {
        const existingUser = await prisma.user.findUnique({
          where: { email: data.email },
        });

        if (existingUser && existingUser.id !== userId) {
          return reply.code(409).send({
            success: false,
            error: {
              message: 'Email already in use',
              statusCode: 409,
            },
          });
        }
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: {
          name: data.name,
          email: data.email,
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          created_at: true,
          updated_at: true,
        },
      });

      return reply.code(200).send({
        success: true,
        data: user,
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
