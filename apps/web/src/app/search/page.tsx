'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products';
import { categoriesApi } from '@/lib/api/categories';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Button, Input } from '@shop/ui';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils/format';
import { Search as SearchIcon } from 'lucide-react';

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSearch = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('created_at_desc');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getCategories,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['search-products', searchTerm, selectedCategory, sortBy],
    queryFn: () =>
      productsApi.getProducts({
        search: searchTerm || undefined,
        category_id: selectedCategory || undefined,
        sort_by: sortBy as any,
        limit: 20,
      }),
    enabled: searchTerm.length >= 2 || selectedCategory.length > 0,
  });

  useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm) {
      router.push(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">Поиск товаров</h1>

      <div className="mb-8 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Введите название товара..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
            />
            <SearchIcon className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Button type="submit">Найти</Button>
        </form>

        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="category" className="text-sm font-medium">
              Категория:
            </label>
            <select
              id="category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Все категории</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm font-medium">
              Сортировка:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="created_at_desc">Сначала новые</option>
              <option value="price_asc">Сначала дешевые</option>
              <option value="price_desc">Сначала дорогие</option>
              <option value="name_asc">По названию (А-Я)</option>
              <option value="name_desc">По названию (Я-А)</option>
            </select>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Поиск...</p>
          </div>
        </div>
      )}

      {!isLoading && data && (
        <>
          <div className="mb-4">
            <p className="text-muted-foreground">
              {data.total > 0 ? `Найдено товаров: ${data.total}` : 'Ничего не найдено'}
            </p>
          </div>

          {data.products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.products.map((product) => (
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
          ) : (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <SearchIcon className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium">Ничего не найдено</p>
              <p className="text-sm text-muted-foreground mt-2">
                Попробуйте изменить поисковый запрос или фильтры
              </p>
            </div>
          )}
        </>
      )}

      {!searchTerm && !selectedCategory && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <SearchIcon className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
          <p className="text-lg font-medium">Начните поиск</p>
          <p className="text-sm text-muted-foreground mt-2">
            Введите название товара или выберите категорию
          </p>
        </div>
      )}
    </div>
  );
}
