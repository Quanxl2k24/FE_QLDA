"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { ShoppingBag, Menu, X, User, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const totalItems = useCartStore((state) => state.getTotalItems());
  const syncServerCart = useCartStore((state) => state.syncServerCart);

  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  useEffect(() => {
    if (!isInitialized) {
      fetchMe().then((u) => {
        if (u) {
          syncServerCart();
        }
      });
    }
  }, [isInitialized, fetchMe, syncServerCart]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#0e150e]/10 bg-[#f4f3e7]/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-20 max-w-[1200px] items-center justify-between px-6 lg:px-12">
        {/* Left Nav Items */}
        <nav className="hidden items-center gap-8 md:flex">
          {siteConfig.mainNav.slice(0, 2).map((item) => (
            <Link
              key={item.href}
              href={`/${item.href}`}
              className="text-[14px] font-bold uppercase tracking-[0.05em] text-[#0e150e] transition-colors hover:text-[#00473c]"
            >
              {item.title}
            </Link>
          ))}
        </nav>

        {/* Center Logo */}
        <div className="flex items-center">
          <Link
            href="/"
            className="font-extrabold text-[26px] tracking-tight text-[#00473c] select-none hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <span>{siteConfig.name}</span>
            <span className="text-[11px] uppercase font-bold tracking-wider text-[#0e150e]/70 bg-[#e8dcc6] px-2.5 py-1 rounded-full hidden sm:inline-block">
              Trung Thu
            </span>
          </Link>
        </div>

        {/* Right Nav Items & Actions */}
        <div className="hidden items-center gap-6 md:flex">
          {user?.roles?.includes("ADMIN") && (
            <Link
              href="/admin"
              className="rounded-full bg-[#e6ff55] px-3.5 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.05em] text-[#0e150e] transition-opacity hover:opacity-85"
            >
              QUẢN TRỊ
            </Link>
          )}

          {user && (
            <Link
              href="/orders"
              className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.05em] text-[#0e150e] transition-colors hover:text-[#00473c]"
            >
              <Package className="h-4 w-4" />
              ĐƠN HÀNG
            </Link>
          )}

          {/* Cart Count Icon */}
          <Link
            href="/cart"
            className="relative flex items-center justify-center p-2 text-[#00473c] hover:opacity-80 transition-opacity"
            aria-label="Giỏ hàng"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#e6ff55] text-[11px] font-black text-[#0e150e]">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/profile" className="gap-1.5">
                <User className="h-4 w-4" />
                {user.fullName || "Tài khoản"}
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">ĐĂNG NHẬP</Link>
            </Button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-4 md:hidden">
          <Link
            href="/cart"
            className="relative p-2 text-[#00473c]"
            aria-label="Giỏ hàng"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#e6ff55] text-[11px] font-black text-[#0e150e]">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#0e150e]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-[#0e150e]/10 bg-[#f4f3e7] px-6 py-6 md:hidden">
          <nav className="flex flex-col gap-4">
            <Link
              href="/#menu"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[16px] font-bold uppercase tracking-[0.05em] text-[#0e150e] hover:text-[#00473c]"
            >
              THỰC ĐƠN
            </Link>
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[16px] font-bold uppercase tracking-[0.05em] text-[#0e150e] hover:text-[#00473c]"
            >
              GIỎ HÀNG ({totalItems})
            </Link>
            {user?.roles?.includes("ADMIN") && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[16px] font-bold uppercase tracking-[0.05em] text-[#00473c]"
              >
                QUẢN TRỊ (ADMIN)
              </Link>
            )}
            {user && (
              <Link
                href="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[16px] font-bold uppercase tracking-[0.05em] text-[#0e150e] hover:text-[#00473c]"
              >
                ĐƠN HÀNG CỦA TÔI
              </Link>
            )}
            <div className="pt-2">
              {user ? (
                <Button variant="forest" className="w-full" asChild>
                  <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                    {user.fullName || user.email}
                  </Link>
                </Button>
              ) : (
                <Button variant="primary" className="w-full" asChild>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    ĐĂNG NHẬP
                  </Link>
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
