'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Button, Card, Input } from '@shop/ui';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CategoriesPage() {
  const queryClient = useQueryClient();
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/categories');
      return data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/api/categories', newCategory);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setNewCategory({ name: '', description: '' });
      toast.success('Категория успешно создана!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка создания категории', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Категория успешно удалена!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка удаления категории', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  const handleDelete = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-2xl">⚠️</div>
          <div>
            <p className="font-semibold text-base">Удалить категорию?</p>
            <p className="text-sm text-gray-600 mt-1">"{name}"</p>
            <p className="text-xs text-gray-500 mt-1">Это действие нельзя отменить</p>
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            Отмена
          </button>
          <button
            onClick={() => {
              deleteMutation.mutate(id);
              toast.dismiss(t.id);
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors font-medium"
          >
            Удалить
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      style: {
        maxWidth: '400px',
      }
    });
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold">Категории</h1>
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Категории</h1>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Создать категорию</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Название *</label>
              <Input
                value={newCategory.name}
                onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Описание</label>
              <textarea
                value={newCategory.description}
                onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))}
                rows={3}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <Button type="submit" disabled={createMutation.isPending}>
              <Plus className="mr-2 h-5 w-5" />
              {createMutation.isPending ? 'Создание...' : 'Создать'}
            </Button>
          </form>
        </Card>

        <Card className="p-6">
          <h2 className="mb-4 text-xl font-semibold">Список категорий</h2>
          <div className="space-y-2">
            {categories?.map((cat: any) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div>
                  <div className="font-medium">{cat.name}</div>
                  {cat.description && (
                    <div className="text-sm text-muted-foreground">{cat.description}</div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}

            {categories?.length === 0 && (
              <p className="text-center text-muted-foreground">Категорий нет</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
