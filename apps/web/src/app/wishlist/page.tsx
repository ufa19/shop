'use client';

import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { wishlistApi } from '@/lib/api/wishlist';
import { cartApi } from '@/lib/api/cart';
import { useAuthStore } from '@/store/auth';
import { Button, Card, CardContent } from '@shop/ui';
import { Heart, ShoppingCart, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
    }
  }, [user, router]);

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.getWishlist,
    enabled: !!user,
  });

  const removeMutation = useMutation({
    mutationFn: wishlistApi.removeFromWishlist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Товар удален из избранного', {
        duration: 3000,
        icon: '🗑️',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка удаления из избранного', {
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

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="container py-8">
        <h1 className="mb-8 text-3xl font-bold">Избранное</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mb-4 flex justify-center">
              <Heart className="h-16 w-16 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Ваш список избранного пуст</h2>
            <p className="mb-6 text-muted-foreground">
              Добавляйте понравившиеся товары, чтобы не потерять их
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
      <h1 className="mb-8 text-3xl font-bold">Избранное</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {wishlist.map((item) => (
          <Card key={item.id} className="group relative flex flex-col">
            <button
              onClick={() => removeMutation.mutate(item.id)}
              className="absolute right-2 top-2 z-10 rounded-full bg-background p-2 shadow-md transition-opacity hover:bg-destructive hover:text-destructive-foreground"
              disabled={removeMutation.isPending}
            >
              <X className="h-4 w-4" />
            </button>

            <Link href={`/products/${item.product_id}`}>
              <div className="aspect-square overflow-hidden rounded-t-lg bg-muted">
                {item.product.images[0] ? (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.images[0].alt_text || item.product.name}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    Нет изображения
                  </div>
                )}
              </div>
            </Link>

            <CardContent className="flex flex-1 flex-col p-4">
              <Link href={`/products/${item.product_id}`}>
                <h3 className="mb-2 font-semibold hover:text-primary line-clamp-2">
                  {item.product.name}
                </h3>
              </Link>
              <p className="mb-4 flex-1 text-sm text-muted-foreground line-clamp-2">
                {item.product.description}
              </p>

              <div className="space-y-2">
                <div className="text-xl font-bold">{item.product.price} ₸</div>
                <Button
                  className="w-full"
                  size="sm"
                  onClick={() => addToCartMutation.mutate(item.product_id)}
                  disabled={addToCartMutation.isPending}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  В корзину
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
