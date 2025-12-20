import Link from 'next/link';
import { Button } from '@shop/ui';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-5xl font-bold tracking-tight">
              Добро пожаловать в TechShop
            </h1>
            <p className="mb-8 text-xl text-muted-foreground">
              Лучшая электроника по выгодным ценам. Ноутбуки, смартфоны, планшеты и многое другое.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/products">
                <Button size="lg">
                  Перейти в каталог
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products?sort=price_asc">
                <Button size="lg" variant="outline">
                  Спецпредложения
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="container">
          <h2 className="mb-8 text-center text-3xl font-bold">Популярные категории</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Link
              href="/products?category=laptops"
              className="group rounded-lg border p-6 transition-colors hover:border-primary hover:bg-primary/5"
            >
              <h3 className="mb-2 text-xl font-semibold">Ноутбуки</h3>
              <p className="text-muted-foreground">
                Мощные ноутбуки для работы и развлечений
              </p>
            </Link>

            <Link
              href="/products?category=smartphones"
              className="group rounded-lg border p-6 transition-colors hover:border-primary hover:bg-primary/5"
            >
              <h3 className="mb-2 text-xl font-semibold">Смартфоны</h3>
              <p className="text-muted-foreground">
                Последние модели от ведущих производителей
              </p>
            </Link>

            <Link
              href="/products?category=tablets"
              className="group rounded-lg border p-6 transition-colors hover:border-primary hover:bg-primary/5"
            >
              <h3 className="mb-2 text-xl font-semibold">Планшеты</h3>
              <p className="text-muted-foreground">
                Планшеты для работы и досуга
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/50 py-16">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Гарантия качества</h3>
              <p className="text-sm text-muted-foreground">
                Только оригинальная продукция с официальной гарантией
              </p>
            </div>

            <div className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
                    />
                  </svg>
                </div>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Быстрая доставка</h3>
              <p className="text-sm text-muted-foreground">
                Доставка по всему Казахстану от 1 дня
              </p>
            </div>

            <div className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                    />
                  </svg>
                </div>
              </div>
              <h3 className="mb-2 text-lg font-semibold">Поддержка 24/7</h3>
              <p className="text-sm text-muted-foreground">
                Круглосуточная поддержка клиентов
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
