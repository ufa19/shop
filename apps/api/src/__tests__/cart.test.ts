import { describe, it, expect } from 'vitest';

describe('Cart Logic', () => {
  describe('Cart calculations', () => {
    it('should calculate total amount correctly', () => {
      const cartItems = [
        { price: 100, quantity: 2 },
        { price: 50, quantity: 1 },
        { price: 200, quantity: 3 },
      ];

      const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      expect(total).toBe(850); // 200 + 50 + 600
    });

    it('should handle empty cart', () => {
      const cartItems: Array<{ price: number; quantity: number }> = [];
      const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      expect(total).toBe(0);
    });

    it('should calculate single item correctly', () => {
      const cartItems = [{ price: 99.99, quantity: 1 }];
      const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      expect(total).toBeCloseTo(99.99);
    });
  });

  describe('Cart validation', () => {
    it('should validate quantity is positive', () => {
      const validateQuantity = (quantity: number): boolean => {
        return quantity > 0 && Number.isInteger(quantity);
      };

      expect(validateQuantity(1)).toBe(true);
      expect(validateQuantity(10)).toBe(true);
      expect(validateQuantity(0)).toBe(false);
      expect(validateQuantity(-1)).toBe(false);
      expect(validateQuantity(1.5)).toBe(false);
    });

    it('should validate stock availability', () => {
      const checkStock = (requestedQty: number, stockQty: number): boolean => {
        return requestedQty <= stockQty && requestedQty > 0;
      };

      expect(checkStock(5, 10)).toBe(true);
      expect(checkStock(10, 10)).toBe(true);
      expect(checkStock(11, 10)).toBe(false);
      expect(checkStock(0, 10)).toBe(false);
      expect(checkStock(-1, 10)).toBe(false);
    });
  });

  describe('Cart item management', () => {
    it('should update item quantity', () => {
      const cart = [
        { id: '1', productId: 'p1', quantity: 2 },
        { id: '2', productId: 'p2', quantity: 1 },
      ];

      const updateQuantity = (cartItems: typeof cart, itemId: string, newQuantity: number) => {
        return cartItems.map(item =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        );
      };

      const updated = updateQuantity(cart, '1', 5);
      expect(updated[0].quantity).toBe(5);
      expect(updated[1].quantity).toBe(1);
    });

    it('should remove item from cart', () => {
      const cart = [
        { id: '1', productId: 'p1', quantity: 2 },
        { id: '2', productId: 'p2', quantity: 1 },
      ];

      const removeItem = (cartItems: typeof cart, itemId: string) => {
        return cartItems.filter(item => item.id !== itemId);
      };

      const updated = removeItem(cart, '1');
      expect(updated.length).toBe(1);
      expect(updated[0].id).toBe('2');
    });
  });
});
