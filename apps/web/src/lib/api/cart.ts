import { apiClient } from '../api-client';
import { CartResponse, AddToCartRequest, UpdateCartItemRequest } from '@shop/types';

export const cartApi = {
  getCart: async () => {
    const { data } = await apiClient.get<{ success: boolean; data: CartResponse }>('/api/cart');
    return data.data;
  },

  addItem: async (item: AddToCartRequest) => {
    const { data } = await apiClient.post('/api/cart/items', item);
    return data.data;
  },

  updateItem: async (itemId: string, update: UpdateCartItemRequest) => {
    const { data } = await apiClient.patch(`/api/cart/items/${itemId}`, update);
    return data.data;
  },

  removeItem: async (itemId: string) => {
    const { data } = await apiClient.delete(`/api/cart/items/${itemId}`);
    return data.data;
  },

  clearCart: async () => {
    const { data } = await apiClient.delete('/api/cart');
    return data.data;
  },
};
