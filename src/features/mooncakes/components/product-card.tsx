"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useAuthStore } from "@/stores/auth-store";
import { MooncakeItem } from "../types";
import { useState } from "react";
import { FetchError } from "@/lib/fetcher";

interface ProductCardProps {
  item: MooncakeItem;
}

export function ProductCard({ item }: ProductCardProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const addToServerCart = useCartStore((state) => state.addToServerCart);
  const [status, setStatus] = useState<"idle" | "loading" | "added" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isOutOfStock = item.stock <= 0 || !item.defaultVariantId;

  const handleOrder = async () => {
    if (isOutOfStock || !item.defaultVariantId) return;

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${item.slug}`)}`);
      return;
    }

    setStatus("loading");
    setErrorMsg(null);
    try {
      await addToServerCart(item.defaultVariantId, 1);
      setStatus("added");
      setTimeout(() => setStatus("idle"), 1500);
    } catch (err) {
      if (err instanceof FetchError && err.statusCode === 401) {
        router.push(`/login?redirect=${encodeURIComponent(`/products/${item.slug}`)}`);
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : "Không thể thêm vào giỏ");
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    }
  };

  return (
    <article className="group flex flex-col">
      {/* Product Image Container */}
      <Link
        href={`/products/${item.slug}`}
        className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#d8e5d6]/30 block"
      >
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized={item.imageUrl.startsWith("http://localhost")}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {item.isOnlineOnly && (
          <div className="absolute top-3 left-3 z-10">
            <Badge variant="lime">ƯU ĐÃI</Badge>
          </div>
        )}

        {isOutOfStock && (
          <div className="absolute top-3 right-3 z-10">
            <Badge variant="sand">HẾT HÀNG</Badge>
          </div>
        )}

        {/* Quick price tag */}
        <div className="absolute bottom-3 right-3 rounded-full bg-[#0e150e]/80 px-3 py-1 backdrop-blur-md">
          <span className="text-[13px] font-bold text-[#f4f3e7]">
            {formatCurrency(item.price)}
          </span>
        </div>
      </Link>

      {/* Product Information */}
      <div className="flex flex-1 flex-col pt-6">
        <Link
          href={`/products/${item.slug}`}
          className="text-[20px] font-bold leading-snug text-[#0e150e] hover:text-[#00473c] transition-colors"
        >
          {item.name}
        </Link>

        <p className="mt-2 text-[15px] leading-[1.3] text-[#0e150e]/80 font-normal line-clamp-2">
          {item.fillingDescription}
        </p>

        {errorMsg && (
          <p className="mt-2 text-[13px] font-medium text-red-700">{errorMsg}</p>
        )}

        <div className="mt-4 pt-2 flex items-center justify-between gap-4">
          <Button
            variant="ghost-link"
            size="md"
            disabled={isOutOfStock || status === "loading"}
            onClick={handleOrder}
            className="group/btn"
          >
            {isOutOfStock
              ? "Tạm hết hàng"
              : status === "loading"
                ? "Đang thêm..."
                : status === "added"
                  ? "Đã thêm vào giỏ ✓"
                  : "Thêm vào giỏ →"}
          </Button>

          <Link
            href={`/products/${item.slug}`}
            className="text-[13px] font-semibold text-[#00473c]/80 hover:text-[#00473c] underline underline-offset-4"
          >
            Chi tiết
          </Link>
        </div>
      </div>
    </article>
  );
}
