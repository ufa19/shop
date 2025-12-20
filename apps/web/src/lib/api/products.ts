import { apiClient } from '../api-client';
import { ProductListResponse, ProductWithDetails, GetProductsQuery } from '@shop/types';

export const productsApi = {
  getProducts: async (query?: GetProductsQuery) => {
    const { data } = await apiClient.get<{ success: boolean; data: ProductListResponse }>(
      '/api/products',
      { params: query }
    );
    return data.data;
  },

  getProduct: async (id: string) => {
    const { data } = await apiClient.get<{ success: boolean; data: ProductWithDetails }>(
      `/api/products/${id}`
    );
    return data.data;
  },
};
