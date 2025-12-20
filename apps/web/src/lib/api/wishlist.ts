import { apiClient } from '../api-client';
import { WishlistWithProduct, AddToWishlistRequest } from '@shop/types';

export const wishlistApi = {
  getWishlist: async () => {
    const { data } = await apiClient.get<{ success: boolean; data: WishlistWithProduct[] }>('/api/wishlist');
    return data.data;
  },

  addToWishlist: async (request: AddToWishlistRequest) => {
    const { data } = await apiClient.post<{ success: boolean; data: WishlistWithProduct }>('/api/wishlist', request);
    return data.data;
  },

  removeFromWishlist: async (wishlistId: string) => {
    const { data } = await apiClient.delete(`/api/wishlist/${wishlistId}`);
    return data.data;
  },
};
