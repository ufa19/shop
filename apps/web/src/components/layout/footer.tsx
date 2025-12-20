import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-4 text-lg font-semibold">TechShop</h3>
            <p className="text-sm text-muted-foreground">
              Интернет-магазин электроники. Лучшие цены на ноутбуки, смартфоны и планшеты.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Каталог</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="text-muted-foreground hover:text-foreground">
                  Все товары
                </Link>
              </li>
              <li>
                <Link href="/products?category=laptops" className="text-muted-foreground hover:text-foreground">
                  Ноутбуки
                </Link>
              </li>
              <li>
                <Link href="/products?category=smartphones" className="text-muted-foreground hover:text-foreground">
                  Смартфоны
                </Link>
              </li>
              <li>
                <Link href="/products?category=tablets" className="text-muted-foreground hover:text-foreground">
                  Планшеты
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Покупателям</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/cart" className="text-muted-foreground hover:text-foreground">
                  Корзина
                </Link>
              </li>
              <li>
                <Link href="/orders" className="text-muted-foreground hover:text-foreground">
                  Мои заказы
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-muted-foreground hover:text-foreground">
                  Избранное
                </Link>
              </li>
              <li>
                <Link href="/profile" className="text-muted-foreground hover:text-foreground">
                  Профиль
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold">Контакты</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Email: info@techshop.kz</li>
              <li>Тел: +7 (727) 356-35-35</li>
              <li>Адрес: г. Алматы, пр. Достык, 117/6, Dostyk Plaza, 2 этаж</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 TechShop. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}
