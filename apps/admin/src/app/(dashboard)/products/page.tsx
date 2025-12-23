'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { Button, Card } from '@shop/ui';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 20;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', page],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/products?page=${page}&limit=${limit}`);
      return data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Товар успешно удален!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка удаления товара', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleDelete = (id: string, name: string) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-2xl">⚠️</div>
          <div>
            <p className="font-semibold text-base">Удалить товар?</p>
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
        <h1 className="mb-8 text-3xl font-bold">Товары</h1>
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Товары</h1>
        <Link href="/products/new">
          <Button>
            <Plus className="mr-2 h-5 w-5" />
            Добавить товар
          </Button>
        </Link>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="p-4 text-left text-sm font-medium">Название</th>
                <th className="p-4 text-left text-sm font-medium">Категория</th>
                <th className="p-4 text-left text-sm font-medium">Цена</th>
                <th className="p-4 text-left text-sm font-medium">На складе</th>
                <th className="p-4 text-left text-sm font-medium">Статус</th>
                <th className="p-4 text-right text-sm font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data?.products.map((product: any) => (
                <tr key={product.id} className="hover:bg-muted/50">
                  <td className="p-4">
                    <div className="font-medium">{product.name}</div>
                    <div className="text-sm text-muted-foreground line-clamp-1">
                      {product.description}
                    </div>
                  </td>
                  <td className="p-4 text-sm">{product.category.name}</td>
                  <td className="p-4 text-sm font-medium">
                    {new Intl.NumberFormat('ru-RU').format(product.price)} ₸
                  </td>
                  <td className="p-4 text-sm">{product.stock_quantity} шт.</td>
                  <td className="p-4">
                    {product.is_deleted ? (
                      <span className="inline-flex rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                        Удален
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                        Активен
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/products/${product.id}`}>
                        <Button variant="outline" size="sm">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {data?.products.length === 0 && (
            <div className="py-12 text-center text-muted-foreground">
              Товары не найдены
            </div>
          )}
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="text-sm text-muted-foreground">
              Показано {data.products.length} из {data.total} товаров (Страница {data.page} из {data.totalPages})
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
