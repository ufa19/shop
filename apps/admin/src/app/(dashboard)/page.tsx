'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@shop/ui';
import { Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: products } = useQuery({
    queryKey: ['admin-products-count'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/products?limit=1');
      return data.data;
    },
  });

  const { data: orders } = useQuery({
    queryKey: ['admin-orders-count'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/orders?limit=1');
      return data.data;
    },
  });

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Всего товаров
            </CardTitle>
            <Package className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {products?.total || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Заказов
            </CardTitle>
            <ShoppingCart className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders?.total || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Пользователей
            </CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Выручка
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/products/new"
              className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <Package className="h-8 w-8 text-primary" />
              <div>
                <div className="font-medium">Добавить товар</div>
                <div className="text-sm text-muted-foreground">Новый продукт</div>
              </div>
            </Link>

            <Link
              href="/categories"
              className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <TrendingUp className="h-8 w-8 text-primary" />
              <div>
                <div className="font-medium">Категории</div>
                <div className="text-sm text-muted-foreground">Управление</div>
              </div>
            </Link>

            <Link
              href="/orders"
              className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <ShoppingCart className="h-8 w-8 text-primary" />
              <div>
                <div className="font-medium">Заказы</div>
                <div className="text-sm text-muted-foreground">Просмотр всех</div>
              </div>
            </Link>

            <Link
              href="/products"
              className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <Users className="h-8 w-8 text-primary" />
              <div>
                <div className="font-medium">Все товары</div>
                <div className="text-sm text-muted-foreground">Список</div>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
