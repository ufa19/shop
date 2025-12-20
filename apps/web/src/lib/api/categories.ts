import { apiClient } from '../api-client';
import { Category } from '@shop/types';

export const categoriesApi = {
  getCategories: async () => {
    const { data } = await apiClient.get<{ success: boolean; data: Category[] }>(
      '/api/categories'
    );
    return data.data;
  },

  getCategory: async (id: string) => {
    const { data } = await apiClient.get<{ success: boolean; data: Category }>(
      `/api/categories/${id}`
    );
    return data.data;
  },
};
