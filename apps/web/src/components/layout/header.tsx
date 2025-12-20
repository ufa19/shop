'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart';
import { Button } from '@shop/ui';
import { ShoppingCart, User, Heart, GitCompare, Search, Package } from 'lucide-react';

export function Header() {
  const { user, clearAuth } = useAuthStore();
  const { cartCount } = useCartStore();

  const handleLogout = () => {
    clearAuth();
    window.location.href = '/';
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-xl font-bold">TechShop</span>
        </Link>

        <nav className="ml-auto flex items-center gap-4">
          <Link href="/products">
            <Button variant="ghost">Каталог</Button>
          </Link>

          <Link href="/search">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
          </Link>

          {user && (
            <>
              <Link href="/wishlist">
                <Button variant="ghost" size="icon">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>

              <Link href="/compare">
                <Button variant="ghost" size="icon">
                  <GitCompare className="h-5 w-5" />
                </Button>
              </Link>

              <Link href="/orders">
                <Button variant="ghost" size="icon">
                  <Package className="h-5 w-5" />
                </Button>
              </Link>
            </>
          )}

          <Link href="/cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/profile">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                Выйти
              </Button>
            </div>
          ) : (
            <Link href="/auth/login">
              <Button>Войти</Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
