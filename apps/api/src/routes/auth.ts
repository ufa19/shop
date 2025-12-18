import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@shop/db';
import { LoginRequest, RegisterRequest, JWTPayload } from '@shop/types';
import { validateBody } from '../utils/validation';
import { authenticate } from '../middleware/auth';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export async function authRoutes(server: FastifyInstance) {
  // POST /api/auth/register - Register new user
  server.post('/register', async (request, reply) => {
    const data = validateBody(registerSchema, request.body, reply);
    if (!data) return;

    const { email, password, name } = data as RegisterRequest;

    try {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.code(409).send({
          success: false,
          error: {
            message: 'User with this email already exists',
            statusCode: 409,
          },
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: 'CUSTOMER',
        },
      });

      // Generate JWT token
      const payload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const token = server.jwt.sign(payload);

      return reply.code(201).send({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
          token,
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

  // POST /api/auth/login - Login user
  server.post('/login', async (request, reply) => {
    const data = validateBody(loginSchema, request.body, reply);
    if (!data) return;

    const { email, password } = data as LoginRequest;

    try {
      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return reply.code(401).send({
          success: false,
          error: {
            message: 'Invalid email or password',
            statusCode: 401,
          },
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);

      if (!isValidPassword) {
        return reply.code(401).send({
          success: false,
          error: {
            message: 'Invalid email or password',
            statusCode: 401,
          },
        });
      }

      // Generate JWT token
      const payload: JWTPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const token = server.jwt.sign(payload);

      return reply.code(200).send({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          },
          token,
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

  // GET /api/auth/me - Get current user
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
}
