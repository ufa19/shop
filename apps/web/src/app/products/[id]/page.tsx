'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { productsApi } from '@/lib/api/products';
import { cartApi } from '@/lib/api/cart';
import { wishlistApi } from '@/lib/api/wishlist';
import { compareApi } from '@/lib/api/compare';
import { useCartStore } from '@/store/cart';
import { useAuthStore } from '@/store/auth';
import { Button, Card, CardContent } from '@shop/ui';
import { ShoppingCart, Heart, GitCompare } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatPrice } from '@/lib/utils/format';

export default function ProductPage() {
  const params = useParams();
  const id = params.id as string;
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { incrementCart} = useCartStore();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getProduct(id),
  });

  const addToCartMutation = useMutation({
    mutationFn: () => cartApi.addItem({ product_id: id, quantity }),
    onSuccess: () => {
      incrementCart();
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

  const addToWishlistMutation = useMutation({
    mutationFn: () => wishlistApi.addToWishlist({ product_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Товар добавлен в избранное!', {
        duration: 3000,
        icon: '❤️',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка добавления в избранное', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const addToCompareMutation = useMutation({
    mutationFn: () => compareApi.addToCompare({ product_id: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compare'] });
      toast.success('Товар добавлен к сравнению!', {
        duration: 3000,
        icon: '⚖️',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка добавления к сравнению', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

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

  if (error || !product) {
    return (
      <div className="container py-8">
        <div className="rounded-lg border border-destructive bg-destructive/10 p-6 text-center">
          <p className="text-destructive">Товар не найден</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="grid gap-8 md:grid-cols-2">
        {/* Product Images with Slider */}
        <div>
          {/* Main Media */}
          <div className="aspect-square overflow-hidden rounded-lg border bg-black mb-4">
            {product.images[selectedImageIndex] ? (
              (() => {
                const currentMedia = product.images[selectedImageIndex];
                const isVideo = currentMedia.url.endsWith('.webm');

                return isVideo ? (
                  <video
                    key={currentMedia.id}
                    src={currentMedia.url}
                    className="h-full w-full object-contain"
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    onError={(e) => {
                      console.error('Video load error:', currentMedia.url);
                    }}
                  >
                    <source src={currentMedia.url} type="video/webm" />
                    Ваш браузер не поддерживает видео
                  </video>
                ) : (
                  <img
                    src={currentMedia.url}
                    alt={currentMedia.alt_text || product.name}
                    className="h-full w-full object-contain transition-opacity duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.onerror = null;
                      target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400"%3E%3Crect fill="%23000" width="400" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EИзображение не найдено%3C/text%3E%3C/svg%3E';
                    }}
                  />
                );
              })()
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                Нет изображения
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => {
                const isVideo = image.url.endsWith('.webm');

                return (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative aspect-square overflow-hidden rounded border-2 transition-all hover:border-primary ${
                      selectedImageIndex === index
                        ? 'border-primary ring-2 ring-primary ring-offset-2'
                        : 'border-gray-200'
                    }`}
                  >
                    {isVideo ? (
                      <div className="relative h-full w-full bg-black">
                        <video
                          src={image.url}
                          className="h-full w-full object-cover"
                          muted
                          playsInline
                          preload="metadata"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-black/60 rounded-full p-2">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={image.url}
                        alt={image.alt_text || product.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
                          target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="10" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EНет фото%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          <div className="mb-4">
            <h1 className="mb-2 text-3xl font-bold">{product.name}</h1>
            <div className="flex items-center gap-4">
              {product.averageRating && (
                <div className="flex items-center gap-1">
                  <span className="text-lg">⭐ {product.averageRating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({product.reviewCount} отзывов)
                  </span>
                </div>
              )}
              <span className="text-sm text-muted-foreground">
                Категория: {product.category.name}
              </span>
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-2 text-4xl font-bold">{formatPrice(product.price)}</div>
            <div className="text-sm">
              {product.stock_quantity > 0 ? (
                <span className="text-green-600">В наличии: {product.stock_quantity} шт.</span>
              ) : (
                <span className="text-destructive">Нет в наличии</span>
              )}
            </div>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-4">
                <label className="text-sm font-medium">Количество:</label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    disabled={quantity >= product.stock_quantity}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => addToCartMutation.mutate()}
                  disabled={product.stock_quantity === 0 || addToCartMutation.isPending}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {addToCartMutation.isPending ? 'Добавление...' : 'В корзину'}
                </Button>
                {user && (
                  <>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => addToWishlistMutation.mutate()}
                      disabled={addToWishlistMutation.isPending}
                      title="Добавить в избранное"
                    >
                      <Heart className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => addToCompareMutation.mutate()}
                      disabled={addToCompareMutation.isPending}
                      title="Добавить к сравнению"
                    >
                      <GitCompare className="h-5 w-5" />
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="mb-6">
            <h2 className="mb-2 text-xl font-semibold">Описание</h2>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          {product.specifications.length > 0 && (
            <div>
              <h2 className="mb-4 text-xl font-semibold">Характеристики</h2>
              <div className="space-y-2">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.id}
                    className="flex justify-between border-b py-2 text-sm"
                  >
                    <span className="font-medium">{spec.key}</span>
                    <span className="text-muted-foreground">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
