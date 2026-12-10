"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { cancelOrderApi, getOrderDetailApi } from "../api";

interface OrderDetailViewProps {
  idOrCode: string;
}

export function OrderDetailView({ idOrCode }: OrderDetailViewProps) {
  const searchParams = useSearchParams();
  const justCreated = searchParams.get("created") === "1";
  const justPaid = searchParams.get("paid") === "1";
  const queryClient = useQueryClient();
  const [cancelError, setCancelError] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: ["order-detail", idOrCode],
    queryFn: () => getOrderDetailApi(idOrCode),
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: string) =>
      cancelOrderApi(orderId, "Khách hàng yêu cầu hủy đơn"),
    onSuccess: () => {
      setCancelError(null);
      queryClient.invalidateQueries({ queryKey: ["order-detail", idOrCode] });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (err) => {
      setCancelError(err instanceof Error ? err.message : "Không thể hủy đơn");
    },
  });

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[900px] px-6 py-12 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full rounded-[20px]" />
      </div>
    );
  }

  const order = orderQuery.data;
  if (!order) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-[24px] font-bold">Không tìm thấy đơn hàng</h1>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/orders">Quay lại danh sách đơn hàng</Link>
        </Button>
      </div>
    );
  }

  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";

  return (
    <div className="mx-auto max-w-[900px] px-6 py-12 lg:px-12">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.05em] text-[#00473c] hover:opacity-80 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Danh sách đơn hàng
      </Link>

      {(justCreated || justPaid) && (
        <div className="mb-6 flex items-center gap-3 rounded-[16px] bg-[#d8e5d6] p-4 text-[#00473c]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <p className="font-extrabold">
              {justPaid
                ? "Thanh toán trực tuyến thành công!"
                : "Đặt hàng thành công!"}
            </p>
            <p className="text-[14px]">
              Mã đơn hàng của bạn là <strong>{order.orderCode}</strong>.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/80 p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0e150e]/10 pb-5">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#00473c]">
              MÃ ĐƠN HÀNG
            </p>
            <h1 className="text-[28px] font-extrabold text-[#0e150e]">
              {order.orderCode}
            </h1>
            <p className="text-[13px] text-[#0e150e]/60">
              Đặt lúc: {new Date(order.createdAt).toLocaleString("vi-VN")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="lime">{order.status}</Badge>
            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                disabled={cancelMutation.isPending}
                onClick={() => cancelMutation.mutate(order.id)}
              >
                {cancelMutation.isPending ? "Đang hủy..." : "Hủy đơn hàng"}
              </Button>
            )}
          </div>
        </div>

        {cancelError && (
          <div className="rounded-[10px] bg-red-100 px-4 py-2.5 text-[13px] font-medium text-red-800">
            {cancelError}
          </div>
        )}

        {/* Shipping & Payment */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[16px] bg-[#f4f3e7]/70 p-4">
            <h2 className="text-[14px] font-bold uppercase text-[#00473c] mb-2">
              Địa chỉ giao hàng
            </h2>
            <p className="font-bold text-[#0e150e]">
              {order.shippingAddress.recipientName} — {order.shippingAddress.phone}
            </p>
            <p className="mt-1 text-[14px] text-[#0e150e]/75">
              {order.shippingAddress.street}, {order.shippingAddress.ward},{" "}
              {order.shippingAddress.district}, {order.shippingAddress.province}
            </p>
          </div>

          <div className="rounded-[16px] bg-[#f4f3e7]/70 p-4">
            <h2 className="text-[14px] font-bold uppercase text-[#00473c] mb-2">
              Thanh toán
            </h2>
            <p className="font-bold text-[#0e150e]">
              Phương thức: {order.payment?.method ?? "COD"}
            </p>
            <p className="mt-1 text-[14px] text-[#0e150e]/75">
              Trạng thái: <strong>{order.payment?.status ?? "PENDING"}</strong>
            </p>
            {order.payment?.method &&
              order.payment.method !== "COD" &&
              order.payment.status !== "PAID" &&
              order.status !== "CANCELLED" &&
              order.status !== "REFUNDED" && (
                <Button asChild variant="primary" size="sm" className="mt-3">
                  <Link href={`/payment/gateway?orderId=${order.id}`}>
                    Thanh toán ngay
                  </Link>
                </Button>
              )}
          </div>
        </div>

        {/* Items */}
        <div>
          <h2 className="text-[16px] font-bold text-[#0e150e] mb-3">
            Chi tiết sản phẩm
          </h2>
          <div className="divide-y divide-[#0e150e]/10 rounded-[16px] border border-[#0e150e]/10">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div>
                  <p className="font-bold text-[#0e150e]">{item.productName}</p>
                  <p className="text-[13px] text-[#0e150e]/65">
                    {item.variantName ?? ""} • {formatCurrency(Number(item.unitPrice))} ×{" "}
                    {item.quantity}
                  </p>
                </div>
                <span className="font-extrabold text-[#00473c]">
                  {formatCurrency(Number(item.totalPrice))}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="border-t border-[#0e150e]/10 pt-4 space-y-2 text-[15px]">
          <div className="flex justify-between text-[#0e150e]/75">
            <span>Tạm tính</span>
            <span>{formatCurrency(Number(order.subtotal))}</span>
          </div>
          <div className="flex justify-between text-[#0e150e]/75">
            <span>Phí vận chuyển</span>
            <span>{formatCurrency(Number(order.shippingFee))}</span>
          </div>
          <div className="flex justify-between text-[20px] font-extrabold text-[#00473c] pt-2">
            <span>Tổng cộng</span>
            <span>{formatCurrency(Number(order.totalAmount))}</span>
          </div>
        </div>

        {/* Histories */}
        {order.histories && order.histories.length > 0 && (
          <div className="border-t border-[#0e150e]/10 pt-4">
            <h2 className="text-[15px] font-bold text-[#0e150e] mb-3">
              Lịch sử trạng thái
            </h2>
            <div className="space-y-2">
              {order.histories.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between text-[13px] text-[#0e150e]/75"
                >
                  <span>
                    <strong>{h.status}</strong>
                    {h.note ? ` — ${h.note}` : ""}
                  </span>
                  <span>{new Date(h.createdAt).toLocaleString("vi-VN")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
