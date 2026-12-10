"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { getOrderDetailApi, simulatePaymentApi } from "../api";

const METHOD_LABELS: Record<string, { title: string; subtitle: string }> = {
  VNPAY: {
    title: "Cổng thanh toán VNPay (Mô phỏng)",
    subtitle: "Quét mã QR hoặc xác nhận thanh toán thẻ nội địa / quốc tế",
  },
  MOMO: {
    title: "Ví điện tử MoMo (Mô phỏng)",
    subtitle: "Quét mã QR bằng ứng dụng MoMo hoặc xác nhận thanh toán nhanh",
  },
  BANK_TRANSFER: {
    title: "Chuyển khoản Ngân hàng VietQR (Mô phỏng)",
    subtitle: "Chuyển khoản nhanh 24/7 với nội dung tự động theo mã đơn hàng",
  },
};

export function PaymentGatewayView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const orderId = searchParams.get("orderId") ?? "";
  const methodParam = searchParams.get("method") ?? "";

  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: ["order-detail", orderId],
    queryFn: () => getOrderDetailApi(orderId),
    enabled: Boolean(orderId),
  });

  const payMutation = useMutation({
    mutationFn: ({
      action,
      reason,
    }: {
      action: "SUCCESS" | "FAIL";
      reason?: string;
    }) => simulatePaymentApi(orderId, action, reason),
    onSuccess: (res) => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["order-detail", orderId] });
      queryClient.invalidateQueries({ queryKey: ["my-orders"] });

      if (res.success) {
        router.push(`/orders/${orderId}?paid=1`);
      } else {
        setFailedMessage(
          res.message || "Thanh toán thất bại. Vui lòng thử lại."
        );
      }
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Lỗi xử lý thanh toán");
    },
  });

  if (!orderId) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="text-[24px] font-bold">Thiếu thông tin đơn hàng</h1>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/orders">Xem đơn hàng của tôi</Link>
        </Button>
      </div>
    );
  }

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto max-w-xl px-6 py-14 space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full rounded-[24px]" />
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

  const activeMethod = order.payment?.method || methodParam || "VNPAY";
  const methodInfo = METHOD_LABELS[activeMethod] ?? METHOD_LABELS.VNPAY;
  const isAlreadyPaid = order.payment?.status === "PAID";

  return (
    <div className="mx-auto max-w-xl px-6 py-12">
      <Link
        href={`/orders/${order.id}`}
        className="inline-flex items-center gap-2 text-[14px] font-bold uppercase tracking-[0.05em] text-[#00473c] hover:opacity-80 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại chi tiết đơn hàng
      </Link>

      <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/85 p-8 shadow-sm space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#0e150e]/10 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
              <CreditCard className="h-4 w-4" />
              THANH TOÁN TRỰC TUYẾN
            </div>
            <h1 className="mt-1.5 text-[24px] font-extrabold text-[#0e150e]">
              {methodInfo.title}
            </h1>
            <p className="mt-1 text-[14px] text-[#0e150e]/70">
              {methodInfo.subtitle}
            </p>
          </div>
          <Badge variant="lime">{activeMethod}</Badge>
        </div>

        {/* Order info */}
        <div className="rounded-[16px] bg-[#f4f3e7] p-5 space-y-2.5 text-[14px]">
          <div className="flex justify-between">
            <span className="text-[#0e150e]/70">Mã đơn hàng</span>
            <span className="font-mono font-bold text-[#0e150e]">
              {order.orderCode}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#0e150e]/70">Người nhận</span>
            <span className="font-bold text-[#0e150e]">
              {order.shippingAddress.recipientName}
            </span>
          </div>
          <div className="flex justify-between items-baseline border-t border-[#0e150e]/10 pt-2.5">
            <span className="font-bold text-[#0e150e]">Số tiền thanh toán</span>
            <span className="text-[24px] font-extrabold text-[#00473c]">
              {formatCurrency(Number(order.totalAmount))}
            </span>
          </div>
        </div>

        {/* Simulated QR Box */}
        {!isAlreadyPaid && (
          <div className="flex flex-col items-center rounded-[16px] border border-dashed border-[#00473c]/35 bg-[#d8e5d6]/25 p-6 text-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-[16px] bg-white border border-[#0e150e]/10 shadow-sm">
              <QrCode className="h-24 w-24 text-[#00473c]" />
            </div>
            <p className="mt-3 text-[13px] font-bold text-[#00473c]">
              Mã giao dịch dự kiến: {activeMethod}-{order.orderCode}
            </p>
            {activeMethod === "BANK_TRANSFER" && (
              <p className="mt-1 text-[13px] text-[#0e150e]/75">
                Ngân hàng MB Bank • STK: <strong>0987654321</strong> • Nội
                dung: <strong>{order.orderCode}</strong>
              </p>
            )}
          </div>
        )}

        {isAlreadyPaid && (
          <div className="flex items-center gap-3 rounded-[14px] bg-[#d8e5d6] p-4 text-[#00473c]">
            <CheckCircle2 className="h-6 w-6 shrink-0" />
            <div>
              <p className="font-bold">Đơn hàng này đã được thanh toán!</p>
              <p className="text-[13px]">
                Mã giao dịch: {order.payment?.transactionCode}
              </p>
            </div>
          </div>
        )}

        {failedMessage && (
          <div className="flex items-start gap-3 rounded-[14px] bg-red-100 p-4 text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Thanh toán thất bại</p>
              <p className="text-[13px]">{failedMessage}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-[12px] bg-red-100 px-4 py-3 text-[13px] font-medium text-red-800">
            {error}
          </div>
        )}

        {/* Action buttons */}
        {!isAlreadyPaid && (
          <div className="space-y-3 pt-2">
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={payMutation.isPending}
              onClick={() => payMutation.mutate({ action: "SUCCESS" })}
              className="w-full"
            >
              {payMutation.isPending
                ? "Đang xử lý giao dịch..."
                : "Xác nhận thanh toán thành công"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={payMutation.isPending}
              onClick={() =>
                payMutation.mutate({
                  action: "FAIL",
                  reason: "Giao dịch bị từ chối bởi ngân hàng phát hành",
                })
              }
              className="w-full"
            >
              Giả lập thanh toán thất bại / Từ chối
            </Button>
          </div>
        )}

        <div className="flex items-center justify-center gap-2 text-[12px] text-[#0e150e]/55">
          <ShieldCheck className="h-4 w-4 text-[#00473c]" />
          Môi trường cổng thanh toán mô phỏng phục vụ kiểm thử đồ án
        </div>
      </div>
    </div>
  );
}
