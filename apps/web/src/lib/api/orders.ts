import { apiClient } from '../api-client';
import { CreateOrderRequest, OrderWithItems, OrderListResponse, GetOrdersQuery } from '@shop/types';

export const ordersApi = {
  createOrder: async (orderData: CreateOrderRequest) => {
    const { data } = await apiClient.post<{ success: boolean; data: OrderWithItems }>('/api/orders', orderData);
    return data.data;
  },

  getOrders: async (query?: GetOrdersQuery) => {
    const { data } = await apiClient.get<{ success: boolean; data: OrderListResponse }>('/api/orders', {
      params: query,
    });
    return data.data;
  },

  getOrder: async (orderId: string) => {
    const { data } = await apiClient.get<{ success: boolean; data: OrderWithItems }>(`/api/orders/${orderId}`);
    return data.data;
  },
};
