import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';

describe('Authentication', () => {
  describe('Password hashing', () => {
    it('should hash password correctly', async () => {
      const password = 'testPassword123';
      const hashed = await bcrypt.hash(password, 10);

      expect(hashed).toBeDefined();
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(20);
    });

    it('should verify correct password', async () => {
      const password = 'testPassword123';
      const hashed = await bcrypt.hash(password, 10);

      const isValid = await bcrypt.compare(password, hashed);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'testPassword123';
      const wrongPassword = 'wrongPassword456';
      const hashed = await bcrypt.hash(password, 10);

      const isValid = await bcrypt.compare(wrongPassword, hashed);
      expect(isValid).toBe(false);
    });
  });

  describe('Password validation', () => {
    it('should validate password requirements', () => {
      // Минимальная длина 6 символов (как в routes/auth.ts)
      const validatePassword = (password: string): boolean => {
        return password.length >= 6;
      };

      expect(validatePassword('123456')).toBe(true);
      expect(validatePassword('test')).toBe(false);
      expect(validatePassword('')).toBe(false);
      expect(validatePassword('strongPassword123')).toBe(true);
    });
  });

  describe('Email validation', () => {
    it('should validate email format', () => {
      const validateEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      };

      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('test@test.ru')).toBe(true);
      expect(validateEmail('invalid')).toBe(false);
      expect(validateEmail('invalid@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
      expect(validateEmail('user@example')).toBe(false);
    });
  });
});
