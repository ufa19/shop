import { apiClient } from '../api-client';
import { CompareListWithProduct, AddToCompareRequest } from '@shop/types';

export const compareApi = {
  getCompareList: async () => {
    const { data } = await apiClient.get<{ success: boolean; data: CompareListWithProduct[] }>('/api/compare');
    return data.data;
  },

  addToCompare: async (request: AddToCompareRequest) => {
    const { data } = await apiClient.post<{ success: boolean; data: CompareListWithProduct }>('/api/compare', request);
    return data.data;
  },

  removeFromCompare: async (compareId: string) => {
    const { data } = await apiClient.delete(`/api/compare/${compareId}`);
    return data.data;
  },
};
