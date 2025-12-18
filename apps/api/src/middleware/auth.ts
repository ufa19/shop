import { FastifyRequest, FastifyReply } from 'fastify';
import { JWTPayload } from '@shop/types';

// Extend Fastify request type to include user
declare module 'fastify' {
  interface FastifyRequest {
    user?: JWTPayload;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({
      success: false,
      error: {
        message: 'Unauthorized - Invalid or missing token',
        statusCode: 401,
      },
    });
  }
}

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
    const user = request.user as JWTPayload;

    if (user.role !== 'ADMIN') {
      reply.code(403).send({
        success: false,
        error: {
          message: 'Forbidden - Admin access required',
          statusCode: 403,
        },
      });
    }
  } catch (err) {
    reply.code(401).send({
      success: false,
      error: {
        message: 'Unauthorized - Invalid or missing token',
        statusCode: 401,
      },
    });
  }
}

export async function optionalAuth(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    // Do nothing - authentication is optional
  }
}
