'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { productsApi } from '@/lib/api/products';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Button } from '@shop/ui';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils/format';

export default function ProductsPage() {
  const searchParams = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1', 10);
  const category_id = searchParams.get('category_id') || undefined;
  const search = searchParams.get('search') || undefined;
  const sort_by = (searchParams.get('sort_by') as any) || 'created_at_desc';

  const { data, isLoading, error } = useQuery({
    queryKey: ['products', { page, category_id, search, sort_by }],
    queryFn: () => productsApi.getProducts({ page, category_id, search, sort_by }),
  });

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="text-muted-foreground">Загрузка товаров...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6 text-center">
          <p className="text-destructive">Ошибка загрузки товаров</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Каталог товаров</h1>
        <p className="text-muted-foreground">
          Найдено товаров: {data?.total || 0}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data?.products.map((product) => (
          <Card key={product.id} className="flex flex-col">
            <CardHeader>
              <div className="mb-4 aspect-square overflow-hidden rounded-md bg-muted">
                {product.images[0] ? (
                  <img
                    src={product.images[0].url}
                    alt={product.images[0].alt_text || product.name}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23f0f0f0" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EНет изображения%3C/text%3E%3C/svg%3E';
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Нет изображения
                  </div>
                )}
              </div>
              <CardTitle className="line-clamp-2">{product.name}</CardTitle>
              <CardDescription className="line-clamp-2">
                {product.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="mb-2">
                <span className="text-2xl font-bold">{formatPrice(product.price)}</span>
              </div>
              {product.averageRating && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <span>⭐ {product.averageRating}</span>
                  <span>({product.reviewCount} отзывов)</span>
                </div>
              )}
              <div className="mt-2 text-sm text-muted-foreground">
                {product.stock_quantity > 0 ? (
                  <span className="text-green-600">В наличии: {product.stock_quantity} шт.</span>
                ) : (
                  <span className="text-destructive">Нет в наличии</span>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Link href={`/products/${product.id}`} className="w-full">
                <Button className="w-full">Подробнее</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pageNum) => (
            <Link
              key={pageNum}
              href={`/products?page=${pageNum}${category_id ? `&category_id=${category_id}` : ''}${search ? `&search=${search}` : ''}`}
            >
              <Button
                variant={pageNum === page ? 'default' : 'outline'}
                size="sm"
              >
                {pageNum}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
