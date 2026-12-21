"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";
import { FetchError } from "@/lib/fetcher";
import type { MooncakeItem } from "../types";

interface ProductDetailViewProps {
  product: MooncakeItem;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const addToServerCart = useCartStore((state) => state.addToServerCart);

  const availableVariants =
    product.variants.length > 0 ? product.variants : [];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    availableVariants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedVariant =
    availableVariants.find((v) => v.id === selectedVariantId) ??
    availableVariants[0];

  const allImages = [
    ...(product.images ?? []),
    ...(selectedVariant?.images ?? []),
  ];
  const uniqueImageUrls = Array.from(
    new Set(allImages.map((i) => i.imageUrl).filter(Boolean))
  );
  const gallery =
    uniqueImageUrls.length > 0 ? uniqueImageUrls : [product.imageUrl];
  const [activeImage, setActiveImage] = useState(gallery[0]);

  const price = selectedVariant ? Number(selectedVariant.price) : product.price;
  const originalPrice = selectedVariant?.originalPrice
    ? Number(selectedVariant.originalPrice)
    : product.originalPrice;
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const isOutOfStock = !selectedVariant || stock <= 0;

  const handleAddToCart = async () => {
    if (!selectedVariant || isOutOfStock) return;
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`
      );
      return;
    }

    setIsAdding(true);
    setFeedback(null);
    try {
      await addToServerCart(selectedVariant.id, quantity);
      setFeedback({
        type: "success",
        text: "Đã thêm sản phẩm vào giỏ hàng!",
      });
    } catch (err) {
      if (err instanceof FetchError && err.statusCode === 401) {
        router.push(
          `/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`
        );
        return;
      }
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Không thể thêm vào giỏ hàng",
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = () => {
    if (!selectedVariant || isOutOfStock) return;
    if (!user) {
      router.push(
        `/login?redirect=${encodeURIComponent(
          `/checkout?buyNow=1&variantId=${selectedVariant.id}&quantity=${quantity}&name=${encodeURIComponent(product.name)}&variantName=${encodeURIComponent(selectedVariant.name)}&price=${price}`
        )}`
      );
      return;
    }
    router.push(
      `/checkout?buyNow=1&variantId=${selectedVariant.id}&quantity=${quantity}&name=${encodeURIComponent(product.name)}&variantName=${encodeURIComponent(selectedVariant.name)}&price=${price}`
    );
  };

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 lg:px-12">
      <Link
        href="/#menu"
        className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.05em] text-[#00473c] hover:opacity-80 mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại thực đơn
      </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Left: Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-[24px] bg-[#d8e5d6]/30">
            <Image
              src={activeImage || product.imageUrl}
              alt={product.name}
              fill
              priority
              unoptimized={(activeImage || product.imageUrl).startsWith("http://localhost")}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {gallery.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setActiveImage(url)}
                  className={cn(
                    "relative h-20 w-20 shrink-0 overflow-hidden rounded-[12px] border-2 transition-all cursor-pointer",
                    activeImage === url
                      ? "border-[#00473c]"
                      : "border-transparent opacity-60 hover:opacity-100"
                  )}
                >
                  <Image
                    src={url}
                    alt={product.name}
                    fill
                    unoptimized={url.startsWith("http://localhost")}
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Variant selector */}
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            <Badge variant="forest">{product.brand}</Badge>
            {isOutOfStock ? (
              <Badge variant="sand">HẾT HÀNG</Badge>
            ) : (
              <Badge variant="sage">CÒN {stock} SẢN PHẨM</Badge>
            )}
          </div>

          <h1 className="mt-4 text-[34px] md:text-[42px] font-extrabold leading-[1.1] tracking-tight text-[#0e150e]">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-4">
            <span className="text-[28px] font-extrabold text-[#00473c]">
              {formatCurrency(price)}
            </span>
            {originalPrice && originalPrice > price && (
              <span className="text-[18px] text-[#0e150e]/45 line-through">
                {formatCurrency(originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-6 text-[16px] leading-relaxed text-[#0e150e]/80">
            {product.fillingDescription}
          </p>

          {/* Variants */}
          {availableVariants.length > 0 && (
            <div className="mt-8">
              <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c] mb-3">
                Chọn phân loại / Trọng lượng
              </p>
              <div className="flex flex-wrap gap-3">
                {availableVariants.map((variant) => {
                  const isSelected = variant.id === selectedVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={cn(
                        "rounded-[12px] border-2 px-4 py-2.5 text-left transition-all cursor-pointer",
                        isSelected
                          ? "border-[#00473c] bg-[#00473c] text-[#f4f3e7]"
                          : "border-[#0e150e]/15 bg-white/60 text-[#0e150e] hover:border-[#00473c]/60"
                      )}
                    >
                      <div className="text-[14px] font-bold">{variant.name}</div>
                      <div
                        className={cn(
                          "text-[12px]",
                          isSelected ? "text-[#f4f3e7]/80" : "text-[#0e150e]/60"
                        )}
                      >
                        {formatCurrency(Number(variant.price))}
                        {variant.weight ? ` • ${variant.weight}g` : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
              {selectedVariant && (
                <p className="mt-2 text-[12px] text-[#0e150e]/60">
                  SKU: <span className="font-mono">{selectedVariant.sku}</span>
                </p>
              )}
            </div>
          )}

          {/* Quantity */}
          <div className="mt-8 flex items-center gap-6">
            <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c]">
              Số lượng
            </span>
            <div className="inline-flex items-center rounded-full border border-[#0e150e]/20 bg-white/70 px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="p-2 text-[#0e150e] disabled:opacity-30 cursor-pointer"
                aria-label="Giảm số lượng"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-[15px] font-bold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, stock), q + 1))
                }
                disabled={isOutOfStock || quantity >= stock}
                className="p-2 text-[#0e150e] disabled:opacity-30 cursor-pointer"
                aria-label="Tăng số lượng"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={cn(
                "mt-6 rounded-[12px] px-4 py-3 text-[14px] font-medium",
                feedback.type === "success"
                  ? "bg-[#d8e5d6] text-[#00473c]"
                  : "bg-red-100 text-red-800"
              )}
            >
              {feedback.text}
            </div>
          )}

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Button
              variant="primary"
              size="lg"
              disabled={isOutOfStock || isAdding}
              onClick={handleAddToCart}
              className="flex-1 gap-2"
            >
              <ShoppingBag className="h-5 w-5" />
              {isAdding ? "Đang thêm..." : "Thêm vào giỏ hàng"}
            </Button>

            <Button
              variant="forest"
              size="lg"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="flex-1 gap-2"
            >
              <Zap className="h-5 w-5" />
              Mua ngay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
