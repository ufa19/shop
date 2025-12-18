import { z } from 'zod';
import { FastifyReply } from 'fastify';

export function validateBody<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
  reply: FastifyReply
): z.infer<T> | null {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      reply.code(400).send({
        success: false,
        error: {
          message: 'Validation error',
          statusCode: 400,
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      });
      return null;
    }
    throw error;
  }
}

export function validateQuery<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
  reply: FastifyReply
): z.infer<T> | null {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      reply.code(400).send({
        success: false,
        error: {
          message: 'Invalid query parameters',
          statusCode: 400,
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      });
      return null;
    }
    throw error;
  }
}
