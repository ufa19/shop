'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '@shop/ui';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const { user, token, clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  useEffect(() => {
    if (!token) {
      router.push('/auth/login');
    }
  }, [token, router]);

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/users/me');
      return data.data;
    },
    enabled: !!token,
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
      });
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.patch('/api/users/me', formData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Профиль успешно обновлен!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка обновления профиля', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  const handleLogout = () => {
    clearAuth();
    router.push('/');
    toast.success('Вы вышли из системы', {
      duration: 3000,
      icon: '👋',
    });
  };

  if (!token) {
    return null;
  }

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="mb-8 text-3xl font-bold">Профиль</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Информация о пользователе</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Имя
                </label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-4">
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Сохранение...' : 'Сохранить'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Роль</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              Роль: <span className="font-medium">{profile?.role === 'ADMIN' ? 'Администратор' : 'Покупатель'}</span>
            </p>
            {profile?.role === 'ADMIN' && (
              <div className="mt-4">
                <Button variant="outline" onClick={() => router.push('http://localhost:3002')}>
                  Открыть панель администратора
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-destructive">
          <CardHeader>
            <CardTitle>Выход</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={handleLogout}>
              Выйти из системы
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
