'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ordersApi } from '@/lib/api/orders';
import { useAuthStore } from '@/store/auth';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shop/ui';
import { Package, ChevronRight } from 'lucide-react';

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const statusLabels = {
  PENDING: 'Ожидает',
  PROCESSING: 'В обработке',
  SHIPPED: 'Отправлен',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменен',
};

export default function OrdersPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.getOrders(),
    enabled: !!user,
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
            <p className="text-muted-foreground">Загрузка заказов...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.orders.length === 0) {
    return (
      <div className="container py-8">
        <h1 className="mb-8 text-3xl font-bold">Мои заказы</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mb-4 flex justify-center">
              <Package className="h-16 w-16 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">У вас пока нет заказов</h2>
            <p className="mb-6 text-muted-foreground">
              Начните делать покупки и ваши заказы появятся здесь
            </p>
            <Button onClick={() => router.push('/products')}>
              Перейти в каталог
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">Мои заказы</h1>

      <div className="space-y-4">
        {data.orders.map((order) => (
          <Card key={order.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-base">
                    Заказ #{order.id.slice(0, 8).toUpperCase()}
                  </CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString('ru-RU', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                    statusColors[order.status]
                  }`}
                >
                  {statusLabels[order.status]}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                      {item.product.images[0] ? (
                        <img
                          src={item.product.images[0].url}
                          alt={item.product.images[0].alt_text || item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          Нет фото
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <Link href={`/products/${item.product_id}`}>
                        <h3 className="text-sm font-medium hover:text-primary">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} × {item.price_at_order} ₸
                      </p>
                    </div>
                    <div className="text-sm font-medium">
                      {item.price_at_order * item.quantity} ₸
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t pt-4">
                <div>
                  <p className="text-sm text-muted-foreground">Адрес доставки:</p>
                  <p className="text-sm">{order.delivery_address}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Итого:</p>
                  <p className="text-lg font-bold">{order.total_amount} ₸</p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/order-success?orderId=${order.id}`)}
                  className="flex-1"
                >
                  Подробнее
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
                {order.status === 'DELIVERED' && order.items.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/products/${order.items[0].product_id}`)}
                  >
                    Купить снова
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pageNum) => (
            <Button
              key={pageNum}
              variant={pageNum === data.page ? 'default' : 'outline'}
              size="sm"
            >
              {pageNum}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
