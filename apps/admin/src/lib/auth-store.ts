import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN';
}

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  setAuth: (user: AdminUser, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem('admin_token', token);
        set({ user, token });
      },
      clearAuth: () => {
        localStorage.removeItem('admin_token');
        set({ user: null, token: null });
      },
    }),
    {
      name: 'admin-auth-storage',
    }
  )
);
