'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { Button, Card } from '@shop/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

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
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', page],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/orders?page=${page}&limit=${limit}`);
      return data.data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      await apiClient.patch(`/api/orders/${orderId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Статус заказа успешно обновлен!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка обновления статуса', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleStatusChange = (orderId: string, status: string) => {
    updateStatusMutation.mutate({ orderId, status });
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold">Заказы</h1>
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Заказы</h1>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-4 text-left text-sm font-medium">ID</th>
                <th className="p-4 text-left text-sm font-medium">Дата</th>
                <th className="p-4 text-left text-sm font-medium">Товаров</th>
                <th className="p-4 text-left text-sm font-medium">Сумма</th>
                <th className="p-4 text-left text-sm font-medium">Адрес доставки</th>
                <th className="p-4 text-left text-sm font-medium">Статус</th>
                <th className="p-4 text-left text-sm font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.orders.map((order: any) => (
                <tr key={order.id} className="hover:bg-muted/50">
                  <td className="p-4 text-sm font-mono">{order.id.slice(0, 8)}...</td>
                  <td className="p-4 text-sm">
                    {new Date(order.created_at).toLocaleDateString('ru-RU')}
                  </td>
                  <td className="p-4 text-sm">{order.items.length} шт.</td>
                  <td className="p-4 text-sm font-medium">
                    {new Intl.NumberFormat('ru-RU').format(order.total_amount)} ₸
                  </td>
                  <td className="p-4 text-sm max-w-xs truncate">{order.delivery_address}</td>
                  <td className="p-4">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        statusColors[order.status as keyof typeof statusColors]
                      }`}
                    >
                      {statusLabels[order.status as keyof typeof statusLabels]}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                      disabled={updateStatusMutation.isPending}
                    >
                      <option value="PENDING">Ожидает</option>
                      <option value="PROCESSING">В обработке</option>
                      <option value="SHIPPED">Отправлен</option>
                      <option value="DELIVERED">Доставлен</option>
                      <option value="CANCELLED">Отменен</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {data?.orders.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              Заказов нет
            </div>
          )}
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="text-sm text-muted-foreground">
              Показано {data.orders.length} из {data.total} заказов (Страница {data.page} из {data.totalPages})
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Назад
              </Button>

              {/* Page numbers */}
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, data.totalPages) }, (_, i) => {
                  let pageNumber;
                  if (data.totalPages <= 5) {
                    pageNumber = i + 1;
                  } else if (page <= 3) {
                    pageNumber = i + 1;
                  } else if (page >= data.totalPages - 2) {
                    pageNumber = data.totalPages - 4 + i;
                  } else {
                    pageNumber = page - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNumber}
                      variant={page === pageNumber ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setPage(pageNumber)}
                      className="min-w-[2.5rem]"
                    >
                      {pageNumber}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page === data.totalPages}
              >
                Вперед
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
