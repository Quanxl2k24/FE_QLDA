"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCart } from "../hooks/use-cart";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?q=80&w=800&auto=format&fit=crop";

export function CartView() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const { cartQuery, updateQuantityMutation, clearCartMutation } = useCart();

  const items = useMemo(
    () => cartQuery.data?.items ?? [],
    [cartQuery.data?.items]
  );

  const [deselectedIds, setDeselectedIds] = useState<string[]>([]);

  const selectedIds = useMemo(() => {
    return items
      .filter(
        (item) => item.isAvailable && !deselectedIds.includes(item.cartItemId)
      )
      .map((item) => item.cartItemId);
  }, [items, deselectedIds]);

  const selectedTotal = useMemo(() => {
    return items
      .filter((item) => selectedIds.includes(item.cartItemId))
      .reduce((sum, item) => sum + item.subtotal, 0);
  }, [items, selectedIds]);

  const toggleSelect = (cartItemId: string) => {
    setDeselectedIds((prev) =>
      prev.includes(cartItemId)
        ? prev.filter((id) => id !== cartItemId)
        : [...prev, cartItemId]
    );
  };

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-[1100px] px-6 py-14 space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-32 w-full rounded-[20px]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#00473c]/60" />
        <h1 className="mt-4 text-[28px] font-extrabold text-[#0e150e]">
          Giỏ hàng của bạn
        </h1>
        <p className="mt-2 text-[15px] text-[#0e150e]/70">
          Vui lòng đăng nhập để xem và quản lý giỏ hàng đồng bộ từ hệ thống.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/login?redirect=/cart">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  if (cartQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[1100px] px-6 py-14 space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-32 w-full rounded-[20px]" />
        <Skeleton className="h-32 w-full rounded-[20px]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#00473c]/60" />
        <h1 className="mt-4 text-[28px] font-extrabold text-[#0e150e]">
          Giỏ hàng đang trống
        </h1>
        <p className="mt-2 text-[15px] text-[#0e150e]/70">
          Hãy khám phá thực đơn bánh trung thu thủ công để thêm sản phẩm yêu thích.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/#menu">Khám phá thực đơn</Link>
        </Button>
      </div>
    );
  }

  const handleCheckout = () => {
    if (selectedIds.length === 0) return;
    router.push(`/checkout?cartItemIds=${encodeURIComponent(selectedIds.join(","))}`);
  };

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-12 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
            GIỎ HÀNG CỦA BẠN
          </p>
          <h1 className="mt-1 text-[32px] font-extrabold text-[#0e150e]">
            Giỏ hàng ({cartQuery.data?.totalQuantity ?? 0} sản phẩm)
          </h1>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={clearCartMutation.isPending}
          onClick={() => clearCartMutation.mutate()}
          className="gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Xóa toàn bộ
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart items list */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const isChecked = selectedIds.includes(item.cartItemId);
            return (
              <div
                key={item.cartItemId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[20px] border border-[#0e150e]/10 bg-white/75 p-5"
              >
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    disabled={!item.isAvailable}
                    onChange={() => toggleSelect(item.cartItemId)}
                    className="h-5 w-5 accent-[#00473c] cursor-pointer"
                  />

                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] bg-[#d8e5d6]/30">
                    <Image
                      src={item.imageUrl || FALLBACK_IMAGE}
                      alt={item.productName}
                      fill
                      unoptimized
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="text-[17px] font-bold text-[#0e150e]">
                      {item.productName}
                    </h3>
                    <p className="text-[13px] text-[#0e150e]/65">
                      {item.variantName} • SKU: {item.sku}
                    </p>
                    <p className="mt-1 text-[15px] font-bold text-[#00473c]">
                      {formatCurrency(item.unitPrice)}
                    </p>
                    {!item.isAvailable && (
                      <Badge variant="sand" className="mt-1">
                        {item.unavailableReason === "OUT_OF_STOCK"
                          ? "Hết hàng"
                          : item.unavailableReason === "INSUFFICIENT_STOCK"
                            ? `Chỉ còn ${item.stock}`
                            : "Ngừng kinh doanh"}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center rounded-full border border-[#0e150e]/15 bg-[#f4f3e7] px-2 py-1">
                    <button
                      type="button"
                      disabled={updateQuantityMutation.isPending}
                      onClick={() =>
                        updateQuantityMutation.mutate({
                          cartItemId: item.cartItemId,
                          quantity: Math.max(0, item.quantity - 1),
                        })
                      }
                      className="p-1.5 text-[#0e150e] cursor-pointer"
                      aria-label="Giảm"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-[14px] font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        updateQuantityMutation.isPending ||
                        item.quantity >= item.stock
                      }
                      onClick={() =>
                        updateQuantityMutation.mutate({
                          cartItemId: item.cartItemId,
                          quantity: item.quantity + 1,
                        })
                      }
                      className="p-1.5 text-[#0e150e] disabled:opacity-30 cursor-pointer"
                      aria-label="Tăng"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-[95px] text-right">
                    <p className="text-[15px] font-extrabold text-[#0e150e]">
                      {formatCurrency(item.subtotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={updateQuantityMutation.isPending}
                    onClick={() =>
                      updateQuantityMutation.mutate({
                        cartItemId: item.cartItemId,
                        quantity: 0,
                      })
                    }
                    className="p-2 text-[#0e150e]/50 hover:text-red-700 cursor-pointer"
                    aria-label="Xóa sản phẩm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary card */}
        <div className="h-fit rounded-[24px] border border-[#0e150e]/10 bg-white/80 p-6 space-y-4">
          <h2 className="text-[20px] font-extrabold text-[#0e150e]">
            Tóm tắt đơn hàng
          </h2>

          <div className="flex justify-between text-[15px] text-[#0e150e]/75">
            <span>Sản phẩm đã chọn</span>
            <span className="font-bold">{selectedIds.length} mặt hàng</span>
          </div>

          <div className="border-t border-[#0e150e]/10 pt-4 flex justify-between items-baseline">
            <span className="text-[16px] font-bold text-[#0e150e]">Tạm tính</span>
            <span className="text-[24px] font-extrabold text-[#00473c]">
              {formatCurrency(selectedTotal)}
            </span>
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={selectedIds.length === 0}
            onClick={handleCheckout}
            className="w-full"
          >
            Tiến hành đặt hàng
          </Button>
        </div>
      </div>
    </div>
  );
}
