import { randomUUID } from 'crypto';
import { FastifyRequest, FastifyReply } from 'fastify';

export function getOrCreateSessionId(request: FastifyRequest, reply: FastifyReply): string {
  // Check if session_id cookie exists
  let sessionId = request.cookies.session_id;

  if (!sessionId) {
    // Generate new session ID
    sessionId = randomUUID();

    // Set cookie with 30 days expiration
    reply.setCookie('session_id', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days in seconds
      path: '/',
    });
  }

  return sessionId;
}

export function getUserIdOrSessionId(request: FastifyRequest, reply: FastifyReply): {
  userId?: string;
  sessionId?: string;
} {
  // Check if user is authenticated
  if (request.user) {
    return { userId: request.user.userId };
  }

  // Otherwise use session_id
  const sessionId = getOrCreateSessionId(request, reply);
  return { sessionId };
}
