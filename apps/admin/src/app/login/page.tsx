'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuthStore } from '@/lib/auth-store';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input } from '@shop/ui';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post('/api/auth/login', { email, password });
      return data.data;
    },
    onSuccess: (data) => {
      if (data.user.role !== 'ADMIN') {
        toast.error('Доступ запрещен. Требуются права администратора.', {
          duration: 4000,
          icon: '🚫',
        });
        return;
      }
      setAuth(data.user, data.token);
      toast.success('Успешный вход!', {
        duration: 2000,
        icon: '✅',
      });
      router.push('/');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка входа', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">TechShop Admin</CardTitle>
          <CardDescription>
            Войдите с правами администратора
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="admin@shop.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Пароль
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? 'Вход...' : 'Войти'}
            </Button>

            <div className="text-center text-xs text-muted-foreground">
              Тестовый аккаунт: admin@shop.com / admin123
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
