"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { getMyOrdersApi } from "../api";

const STATUS_TABS = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "Chờ xác nhận" },
  { id: "CONFIRMED", label: "Đã xác nhận" },
  { id: "PROCESSING", label: "Đang chuẩn bị" },
  { id: "SHIPPING", label: "Đang giao" },
  { id: "DELIVERED", label: "Đã giao" },
  { id: "CANCELLED", label: "Đã hủy" },
];

export function MyOrdersView() {
  const { user, isInitialized } = useAuthStore();
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const ordersQuery = useQuery({
    queryKey: ["my-orders", user?.id, status, page],
    queryFn: () => getMyOrdersApi({ status, page, limit: 10 }),
    enabled: Boolean(user),
  });

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-[1000px] px-6 py-14 space-y-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-32 w-full rounded-[20px]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <Package className="mx-auto h-12 w-12 text-[#00473c]/60" />
        <h1 className="mt-4 text-[28px] font-extrabold text-[#0e150e]">
          Đơn hàng của tôi
        </h1>
        <p className="mt-2 text-[15px] text-[#0e150e]/70">
          Vui lòng đăng nhập để xem lịch sử đơn hàng của bạn.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/login?redirect=/orders">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  const orders = ordersQuery.data?.orders ?? [];
  const totalPages = ordersQuery.data?.totalPages ?? 1;

  return (
    <div className="mx-auto max-w-[1000px] px-6 py-12 lg:px-12">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
        THEO DÕI ĐƠN HÀNG
      </p>
      <h1 className="mt-1 mb-6 text-[32px] font-extrabold text-[#0e150e]">
        Đơn hàng của tôi
      </h1>

      {/* Filter tabs */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setStatus(tab.id);
              setPage(1);
            }}
            className={cn(
              "rounded-full px-4 py-2 text-[13px] font-bold whitespace-nowrap transition-colors cursor-pointer",
              status === tab.id
                ? "bg-[#00473c] text-[#f4f3e7]"
                : "bg-white/70 text-[#0e150e]/75 hover:bg-[#d8e5d6]/50"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {ordersQuery.isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-[20px]" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[24px] bg-[#d8e5d6]/30 p-12 text-center">
          <p className="text-[17px] font-semibold text-[#0e150e]/75">
            Bạn chưa có đơn hàng nào ở trạng thái này.
          </p>
          <Button asChild variant="primary" className="mt-5">
            <Link href="/#menu">Đặt bánh ngay</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block rounded-[20px] border border-[#0e150e]/10 bg-white/75 p-6 transition-all hover:border-[#00473c]/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#00473c]">
                    Mã đơn: {order.orderCode}
                  </span>
                  <p className="mt-1 text-[13px] text-[#0e150e]/60">
                    Ngày đặt:{" "}
                    {new Date(order.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      order.status === "DELIVERED"
                        ? "lime"
                        : order.status === "CANCELLED"
                          ? "sand"
                          : "sage"
                    }
                  >
                    {order.status}
                  </Badge>
                  <span className="text-[18px] font-extrabold text-[#00473c]">
                    {formatCurrency(Number(order.totalAmount))}
                  </span>
                </div>
              </div>

              <div className="mt-4 border-t border-[#0e150e]/10 pt-3 flex flex-wrap items-center justify-between text-[14px] text-[#0e150e]/75">
                <span>
                  {order.totalQuantity} sản phẩm • Thanh toán:{" "}
                  <strong>{order.payment?.method ?? "COD"}</strong>
                </span>
                <span className="font-bold text-[#00473c]">Xem chi tiết →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Trang trước
          </Button>
          <span className="flex items-center text-[14px] font-bold">
            Trang {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
}
