'use client';

import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { compareApi } from '@/lib/api/compare';
import { cartApi } from '@/lib/api/cart';
import { useAuthStore } from '@/store/auth';
import { Button, Card } from '@shop/ui';
import { GitCompare, X, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ComparePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  const { data: compareList, isLoading } = useQuery({
    queryKey: ['compare'],
    queryFn: compareApi.getCompareList,
    enabled: !!user,
  });

  const removeMutation = useMutation({
    mutationFn: compareApi.removeFromCompare,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compare'] });
      toast.success('Товар удален из сравнения', {
        duration: 3000,
        icon: '🗑️',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка удаления из сравнения', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: (productId: string) =>
      cartApi.addItem({ product_id: productId, quantity: 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Товар добавлен в корзину!', {
        duration: 3000,
        icon: '🛒',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка добавления в корзину', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  if (!user) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-muted-foreground">Загрузка...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!compareList || compareList.length === 0) {
    return (
      <div className="container py-8">
        <h1 className="mb-8 text-3xl font-bold">Сравнение товаров</h1>
        <Card className="p-12 text-center">
          <div className="mb-4 flex justify-center">
            <GitCompare className="h-16 w-16 text-muted-foreground" />
          </div>
          <h2 className="mb-2 text-xl font-semibold">Список сравнения пуст</h2>
          <p className="mb-6 text-muted-foreground">
            Добавьте товары для сравнения характеристик (максимум 4)
          </p>
          <Button onClick={() => router.push('/products')}>
            Перейти в каталог
          </Button>
        </Card>
      </div>
    );
  }

  // Собираем все уникальные характеристики
  const allSpecKeys = new Set<string>();
  compareList.forEach((item) => {
    item.product.specifications?.forEach((spec) => {
      allSpecKeys.add(spec.key);
    });
  });
  const specKeys = Array.from(allSpecKeys);

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Сравнение товаров</h1>
        <p className="text-sm text-muted-foreground">
          {compareList.length} из 4 товаров
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-48 border-b bg-muted/50 p-4 text-left font-semibold">
                Характеристика
              </th>
              {compareList.map((item) => (
                <th key={item.id} className="border-b border-l bg-muted/50 p-4">
                  <div className="relative">
                    <button
                      onClick={() => removeMutation.mutate(item.id)}
                      className="absolute -right-2 -top-2 rounded-full bg-background p-1 shadow-md hover:bg-destructive hover:text-destructive-foreground"
                      disabled={removeMutation.isPending}
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <Link href={`/products/${item.product_id}`}>
                      <div className="mb-4 aspect-square overflow-hidden rounded-md bg-background">
                        {item.product.images[0] ? (
                          <img
                            src={item.product.images[0].url}
                            alt={item.product.images[0].alt_text || item.product.name}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted-foreground">
                            Нет фото
                          </div>
                        )}
                      </div>
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Название */}
            <tr>
              <td className="border-b p-4 font-semibold">Название</td>
              {compareList.map((item) => (
                <td key={item.id} className="border-b border-l p-4">
                  <Link
                    href={`/products/${item.product_id}`}
                    className="font-medium hover:text-primary"
                  >
                    {item.product.name}
                  </Link>
                </td>
              ))}
            </tr>

            {/* Цена */}
            <tr>
              <td className="border-b p-4 font-semibold">Цена</td>
              {compareList.map((item) => (
                <td key={item.id} className="border-b border-l p-4">
                  <div className="text-xl font-bold">{item.product.price} ₸</div>
                </td>
              ))}
            </tr>

            {/* Характеристики */}
            {specKeys.map((specKey) => (
              <tr key={specKey}>
                <td className="border-b p-4 font-semibold">{specKey}</td>
                {compareList.map((item) => {
                  const spec = item.product.specifications?.find(
                    (s) => s.key === specKey
                  );
                  return (
                    <td key={item.id} className="border-b border-l p-4">
                      {spec ? spec.value : '—'}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Действия */}
            <tr>
              <td className="p-4 font-semibold">Действия</td>
              {compareList.map((item) => (
                <td key={item.id} className="border-l p-4">
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={() => addToCartMutation.mutate(item.product_id)}
                      disabled={addToCartMutation.isPending}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      В корзину
                    </Button>
                    <Link href={`/products/${item.product_id}`}>
                      <Button variant="outline" className="w-full" size="sm">
                        Подробнее
                      </Button>
                    </Link>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
