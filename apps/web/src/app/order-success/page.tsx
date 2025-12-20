'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { ordersApi } from '@/lib/api/orders';
import { Button } from '@shop/ui';

export default function OrderSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.getOrder(orderId!),
    enabled: !!orderId,
  });

  useEffect(() => {
    if (!orderId) {
      router.push('/');
    }
  }, [orderId, router]);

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

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900">
      {/* Snowfall Animation */}
      <div className="snowflakes" aria-hidden="true">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="snowflake" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 10}s`,
            animationDuration: `${5 + Math.random() * 10}s`,
            opacity: Math.random(),
            fontSize: `${10 + Math.random() * 20}px`
          }}>
            ❄
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="container relative z-10 py-12">
        <div className="mx-auto max-w-3xl">
          {/* Success Card */}
          <div className="rounded-2xl bg-white/95 p-8 shadow-2xl backdrop-blur-sm md:p-12">
            {/* Santa & Stars */}
            <div className="mb-6 flex justify-center">
              <div className="relative">
                <div className="text-8xl animate-bounce">🎅</div>
                <div className="absolute -right-4 -top-2 text-4xl animate-pulse">⭐</div>
                <div className="absolute -left-4 top-0 text-3xl animate-pulse" style={{ animationDelay: '0.5s' }}>✨</div>
              </div>
            </div>

            {/* Success Message */}
            <h1 className="mb-4 text-center text-4xl font-bold text-green-700 md:text-5xl">
              🎄 Заказ принят! 🎄
            </h1>

            {order && (
              <p className="mb-6 text-center text-xl text-gray-700">
                Номер заказа: <span className="font-mono font-bold text-blue-600">{order.id.slice(0, 8).toUpperCase()}</span>
              </p>
            )}

            {/* New Year Message */}
            <div className="mb-8 rounded-xl bg-gradient-to-r from-red-50 to-green-50 p-6 shadow-lg">
              <div className="mb-3 flex items-center justify-center gap-2 text-2xl">
                <span>🎁</span>
                <h2 className="text-center font-bold text-red-700">С Наступающим Новым Годом!</h2>
                <span>🎁</span>
              </div>
              <p className="text-center text-lg leading-relaxed text-gray-800">
                Ваш заказ успешно оформлен! 🎉
                <br />
                <span className="mt-2 inline-block font-semibold text-blue-700">
                  После новогодних праздников мы добавим удобный сервис оплаты! 💳✨
                </span>
              </p>
            </div>

            {/* Order Details */}
            {order && (
              <div className="mb-8 space-y-4">
                {/* Delivery Address */}
                <div className="rounded-lg border-2 border-green-200 bg-green-50 p-4">
                  <h3 className="mb-2 flex items-center gap-2 font-bold text-green-800">
                    🏠 Адрес доставки:
                  </h3>
                  <p className="text-gray-700">{order.delivery_address}</p>
                </div>

                {/* Order Items */}
                {order.items && order.items.length > 0 && (
                  <div className="rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
                    <h3 className="mb-4 flex items-center gap-2 font-bold text-blue-800">
                      📦 Состав заказа:
                    </h3>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between rounded bg-white p-3">
                          <div>
                            <p className="font-semibold text-gray-800">{item.product.name}</p>
                            <p className="text-sm text-gray-600">
                              {item.quantity} × {item.price_at_order} ₸
                            </p>
                          </div>
                          <div className="font-bold text-gray-800">
                            {item.price_at_order * item.quantity} ₸
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 border-t-2 border-blue-300 pt-4">
                      <div className="flex justify-between text-xl font-bold text-blue-900">
                        <span>Итого:</span>
                        <span>{order.total_amount} ₸</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Next Steps */}
                <div className="rounded-lg border-2 border-yellow-300 bg-gradient-to-r from-yellow-50 to-orange-50 p-4">
                  <p className="mb-2 flex items-center gap-2 font-bold text-orange-800">
                    🎯 Что дальше?
                  </p>
                  <ul className="ml-6 list-disc space-y-2 text-gray-700">
                    <li>Мы обработаем ваш заказ в течение 24 часов</li>
                    <li>Вы получите уведомление об отправке</li>
                    <li>Доставка займёт 1-3 рабочих дня</li>
                    <li className="font-semibold text-green-700">После праздников свяжемся для оплаты! 🎊</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button
                onClick={() => router.push('/products')}
                variant="outline"
                size="lg"
                className="flex-1 border-2 border-green-500 text-green-700 hover:bg-green-50"
              >
                🛍️ Продолжить покупки
              </Button>
              <Button
                onClick={() => router.push('/orders')}
                size="lg"
                className="flex-1 bg-gradient-to-r from-red-600 to-green-600 hover:from-red-700 hover:to-green-700"
              >
                📋 Мои заказы
              </Button>
            </div>

            {/* Footer Message */}
            <div className="mt-8 text-center">
              <p className="text-lg font-semibold text-red-600">
                🎄 Счастливого Нового Года! 🎄
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Спасибо за ваш заказ! До встречи после праздников! ⛄
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS Styles for Snowfall */}
      <style jsx>{`
        .snowflakes {
          position: fixed;
          top: -10%;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 1;
        }

        .snowflake {
          position: absolute;
          top: -10%;
          color: #fff;
          user-select: none;
          animation: fall linear infinite;
          text-shadow: 0 0 5px rgba(255, 255, 255, 0.8);
        }

        @keyframes fall {
          0% {
            transform: translateY(0) rotate(0deg);
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}
