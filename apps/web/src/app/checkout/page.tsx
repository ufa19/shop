'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { cartApi } from '@/lib/api/cart';
import { ordersApi } from '@/lib/api/orders';
import { Button, Card, CardHeader, CardTitle, CardContent, Input } from '@shop/ui';
import { useAuthStore } from '@/store/auth';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.getCart,
  });

  const createOrderMutation = useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Заказ успешно создан!', {
        duration: 3000,
        icon: '✅',
      });
      router.push(`/order-success?orderId=${order.id}`);
    },
    onError: (error: any) => {
      const errorData = error.response?.data?.error;
      if (errorData?.errors && errorData.errors.length > 0) {
        // Show specific validation errors
        errorData.errors.forEach((err: any) => {
          toast.error(`${err.field}: ${err.message}`, {
            duration: 4000,
            icon: '❌',
          });
        });
      } else {
        toast.error(errorData?.message || 'Ошибка при создании заказа', {
          duration: 4000,
          icon: '❌',
        });
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryAddress.trim()) {
      toast.error('Пожалуйста, укажите адрес доставки', {
        duration: 4000,
        icon: '⚠️',
      });
      return;
    }
    if (deliveryAddress.trim().length < 10) {
      toast.error('Адрес доставки должен содержать минимум 10 символов', {
        duration: 4000,
        icon: '⚠️',
      });
      return;
    }
    if (!cart || !cart.cart || !cart.cart.items || cart.cart.items.length === 0) {
      toast.error('Ваша корзина пуста', {
        duration: 4000,
        icon: '🛒',
      });
      return;
    }
    createOrderMutation.mutate({ delivery_address: deliveryAddress });
  };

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

  if (!cart || !cart.cart || !cart.cart.items || cart.cart.items.length === 0) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="mb-4 text-2xl font-bold">Ваша корзина пуста</h2>
            <p className="mb-6 text-muted-foreground">
              Добавьте товары в корзину, чтобы оформить заказ
            </p>
            <Button onClick={() => router.push('/products')}>
              Перейти в каталог
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalAmount = cart.cart.items?.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  ) || 0;

  return (
    <div className="container py-8">
      <h1 className="mb-8 text-3xl font-bold">Оформление заказа</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Форма заказа */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Данные для доставки</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="address" className="mb-2 block text-sm font-medium">
                    Адрес доставки <span className="text-destructive">*</span>
                    <span className="ml-2 text-xs text-muted-foreground">(минимум 10 символов)</span>
                  </label>
                  <textarea
                    id="address"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Город, улица, дом, квартира (например: г. Москва, ул. Ленина, д. 1, кв. 10)"
                    className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                    minLength={10}
                  />
                </div>

                {!user && (
                  <div className="rounded-lg border border-muted bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">
                      <strong>Совет:</strong> Войдите в аккаунт, чтобы сохранить адрес доставки
                      и отслеживать историю заказов
                    </p>
                  </div>
                )}

                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                  <h4 className="mb-2 text-sm font-semibold text-blue-900">💳 Об оплате</h4>
                  <p className="text-sm text-blue-800">
                    Оплата товаров будет реализована в следующей версии. Сейчас вы можете оформить заказ,
                    и менеджер свяжется с вами для согласования способа оплаты.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? 'Оформление...' : 'Оформить заказ'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Сводка заказа */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Ваш заказ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.cart.items?.map((item) => (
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
                    <h3 className="text-sm font-medium">{item.product.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × {item.product.price} ₸
                    </p>
                  </div>
                  <div className="text-sm font-medium">
                    {item.product.price * item.quantity} ₸
                  </div>
                </div>
              ))}

              <div className="border-t pt-4">
                <div className="flex justify-between text-base font-bold">
                  <span>Итого:</span>
                  <span>{totalAmount.toFixed(2)} ₸</span>
                </div>
              </div>

              <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                <p>✓ Бесплатная доставка от 2000 ₸</p>
                <p>✓ Возврат в течение 14 дней</p>
                <p>✓ Официальная гарантия производителя</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
