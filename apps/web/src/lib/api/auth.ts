import { apiClient } from '../api-client';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '@shop/types';

export const authApi = {
  register: async (data: RegisterRequest) => {
    const response = await apiClient.post<{ success: boolean; data: RegisterResponse }>(
      '/api/auth/register',
      data
    );
    return response.data.data;
  },

  login: async (data: LoginRequest) => {
    const response = await apiClient.post<{ success: boolean; data: LoginResponse }>(
      '/api/auth/login',
      data
    );
    return response.data.data;
  },

  getMe: async () => {
    const { data } = await apiClient.get<{ success: boolean; data: any }>('/api/auth/me');
    return data.data;
  },
};
