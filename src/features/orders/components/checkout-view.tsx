"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";
import { createOrderApi, getCheckoutCartPreviewApi } from "../api";
import { CreateOrderSchema } from "../schemas";
import type { PaymentMethod } from "../types";

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; desc: string }[] = [
  { id: "COD", label: "Thanh toán khi nhận hàng (COD)", desc: "Trả tiền mặt khi shipper giao bánh" },
  { id: "BANK_TRANSFER", label: "Chuyển khoản ngân hàng", desc: "Chuyển khoản theo thông tin đơn hàng" },
  { id: "VNPAY", label: "Ví / Cổng VNPay", desc: "Thanh toán trực tuyến qua VNPay" },
  { id: "MOMO", label: "Ví MoMo", desc: "Thanh toán qua ví điện tử MoMo" },
];

export function CheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isInitialized } = useAuthStore();
  const syncServerCart = useCartStore((state) => state.syncServerCart);

  const isBuyNow = searchParams.get("buyNow") === "1";
  const buyNowVariantId = searchParams.get("variantId") ?? "";
  const buyNowQty = Math.max(1, Number(searchParams.get("quantity") ?? "1"));
  const buyNowName = searchParams.get("name") ?? "Sản phẩm bánh trung thu";
  const buyNowVariantName = searchParams.get("variantName") ?? "";
  const buyNowPrice = Number(searchParams.get("price") ?? "0");

  const cartItemIds = useMemo(() => {
    const raw = searchParams.get("cartItemIds");
    if (!raw) return [];
    return raw.split(",").filter(Boolean);
  }, [searchParams]);

  const previewQuery = useQuery({
    queryKey: ["checkout-preview", cartItemIds.join(",")],
    queryFn: () => getCheckoutCartPreviewApi(cartItemIds),
    enabled: Boolean(user) && !isBuyNow,
  });

  const [recipientName, setRecipientName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [street, setStreet] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const effectiveRecipientName = recipientName ?? user?.fullName ?? "";
  const effectivePhone = phone ?? user?.phone ?? "";

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-[1100px] px-6 py-14">
        <p className="text-[16px] text-[#0e150e]/60">Đang tải trang thanh toán...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Đăng nhập để đặt hàng
        </h1>
        <p className="mt-2 text-[15px] text-[#0e150e]/70">
          Vui lòng đăng nhập để hoàn tất đơn hàng và theo dõi giao nhận.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/login?redirect=/cart">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  const checkoutItems = isBuyNow
    ? [
        {
          variantId: buyNowVariantId,
          productName: buyNowName,
          variantName: buyNowVariantName,
          unitPrice: buyNowPrice,
          quantity: buyNowQty,
          subtotal: buyNowPrice * buyNowQty,
        },
      ]
    : previewQuery.data?.items ?? [];

  const totalAmount = isBuyNow
    ? buyNowPrice * buyNowQty
    : previewQuery.data?.totalPrice ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      shippingAddress: {
        recipientName: effectiveRecipientName,
        phone: effectivePhone,
        province,
        district,
        ward,
        street,
        note: deliveryNote || undefined,
      },
      paymentMethod,
      note: orderNote || undefined,
      ...(isBuyNow
        ? { items: [{ variantId: buyNowVariantId, quantity: buyNowQty }] }
        : {
            cartItemIds:
              cartItemIds.length > 0
                ? cartItemIds
                : checkoutItems
                    .map((i) => ("cartItemId" in i ? i.cartItemId : undefined))
                    .filter((id): id is string => Boolean(id)),
          }),
    };

    const parsed = CreateOrderSchema.safeParse(payload);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Thông tin đặt hàng chưa hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createOrderApi(parsed.data);
      await syncServerCart();
      if (result.payment?.paymentUrl) {
        router.push(result.payment.paymentUrl);
      } else {
        router.push(`/orders/${result.order.id}?created=1`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đặt hàng thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] px-6 py-12 lg:px-12">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
        HOÀN TẤT ĐƠN HÀNG
      </p>
      <h1 className="mt-1 mb-8 text-[32px] font-extrabold text-[#0e150e]">
        Thanh toán & Giao hàng
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-2 space-y-8">
          <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-6 md:p-8 space-y-4">
            <h2 className="text-[20px] font-extrabold text-[#0e150e]">
              1. Địa chỉ nhận hàng
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Tên người nhận *
                </label>
                <Input
                  value={effectiveRecipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  required
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Số điện thoại *
                </label>
                <Input
                  value={effectivePhone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0987654321"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Tỉnh / Thành phố *
                </label>
                <Input
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Hà Nội"
                  required
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Quận / Huyện *
                </label>
                <Input
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Cầu Giấy"
                  required
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold mb-1.5">
                  Phường / Xã *
                </label>
                <Input
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  placeholder="Dịch Vọng"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold mb-1.5">
                Địa chỉ chi tiết *
              </label>
              <Input
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Số 123 Đường Cầu Giấy"
                required
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold mb-1.5">
                Ghi chú giao hàng
              </label>
              <Input
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="Giao giờ hành chính, gọi trước khi đến..."
              />
            </div>
          </div>

          <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-6 md:p-8 space-y-4">
            <h2 className="text-[20px] font-extrabold text-[#0e150e]">
              2. Phương thức thanh toán
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={cn(
                    "rounded-[14px] border-2 p-4 text-left transition-all cursor-pointer",
                    paymentMethod === opt.id
                      ? "border-[#00473c] bg-[#d8e5d6]/50"
                      : "border-[#0e150e]/10 bg-white/50 hover:border-[#00473c]/40"
                  )}
                >
                  <div className="text-[14px] font-bold text-[#0e150e]">
                    {opt.label}
                  </div>
                  <div className="mt-1 text-[12px] text-[#0e150e]/65">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-[13px] font-bold mb-1.5">
                Ghi chú đơn hàng
              </label>
              <Input
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Đóng gói quà tặng giúp tôi..."
              />
            </div>
          </div>
        </div>

        {/* Right: Order summary */}
        <div className="h-fit rounded-[24px] border border-[#0e150e]/10 bg-white/80 p-6 space-y-5">
          <h2 className="text-[20px] font-extrabold text-[#0e150e]">
            Sản phẩm đặt mua
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {checkoutItems.map((item, idx) => (
              <div
                key={`${item.variantId}-${idx}`}
                className="flex justify-between gap-3 text-[14px]"
              >
                <div>
                  <p className="font-bold text-[#0e150e]">{item.productName}</p>
                  <p className="text-[12px] text-[#0e150e]/60">
                    {item.variantName} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-[#00473c] shrink-0">
                  {formatCurrency(item.subtotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#0e150e]/10 pt-4 flex justify-between items-baseline">
            <span className="text-[16px] font-bold text-[#0e150e]">
              Tổng thanh toán
            </span>
            <span className="text-[24px] font-extrabold text-[#00473c]">
              {formatCurrency(totalAmount)}
            </span>
          </div>

          {error && (
            <div className="rounded-[10px] bg-red-100 px-3.5 py-2.5 text-[13px] font-medium text-red-800">
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting || checkoutItems.length === 0}
            className="w-full"
          >
            {isSubmitting ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
          </Button>
        </div>
      </form>
    </div>
  );
}
