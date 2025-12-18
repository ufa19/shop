// Authentication related types

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  iat?: number;
  exp?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'CUSTOMER' | 'ADMIN';
  };
  token: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface RegisterResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: 'CUSTOMER' | 'ADMIN';
  };
  token: string;
}

export interface SessionData {
  sessionId: string;
  userId?: string;
}
