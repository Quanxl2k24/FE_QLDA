"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, cn } from "@/lib/utils";
import {
  adminCancelOrderApi,
  adminGetOrdersApi,
  adminUpdateOrderStatusApi,
} from "../api";
import type { OrderStatus } from "../types";

const ORDER_STATUS_OPTIONS: { id: string; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING", label: "PENDING" },
  { id: "CONFIRMED", label: "CONFIRMED" },
  { id: "PROCESSING", label: "PROCESSING" },
  { id: "SHIPPING", label: "SHIPPING" },
  { id: "DELIVERED", label: "DELIVERED" },
  { id: "CANCELLED", label: "CANCELLED" },
  { id: "REFUNDED", label: "REFUNDED" },
];

const NEXT_STATUS_MAP: Record<string, OrderStatus[]> = {
  PENDING: ["CONFIRMED"],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: ["SHIPPING"],
  SHIPPING: ["DELIVERED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export function AdminOrdersView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const ordersQuery = useQuery({
    queryKey: ["admin-orders", search, statusFilter, page],
    queryFn: () =>
      adminGetOrdersApi({
        search: search.trim() || undefined,
        status: statusFilter,
        page,
        limit: 15,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: string;
      status: OrderStatus;
    }) => adminUpdateOrderStatusApi(orderId, status),
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (err) => {
      setError(
        err instanceof Error ? err.message : "Cập nhật trạng thái thất bại"
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: string) =>
      adminCancelOrderApi(orderId, "Quản trị viên hủy đơn hàng"),
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Hủy đơn thất bại");
    },
  });

  const orders = ordersQuery.data?.orders ?? [];
  const totalPages = ordersQuery.data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
          UC 09 • ĐƠN HÀNG
        </p>
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Cập nhật trạng thái đơn hàng
        </h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0e150e]/50" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mã đơn, tên hoặc SĐT..."
            className="pl-10 bg-white/80"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {ORDER_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setStatusFilter(opt.id);
                setPage(1);
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[12px] font-bold whitespace-nowrap cursor-pointer transition-colors",
                statusFilter === opt.id
                  ? "bg-[#00473c] text-[#f4f3e7]"
                  : "bg-white/75 text-[#0e150e]/75 hover:bg-[#d8e5d6]/50"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-[12px] bg-red-100 px-4 py-2.5 text-[14px] font-medium text-red-800">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const nextStatuses = NEXT_STATUS_MAP[order.status] ?? [];
          const canCancel =
            order.status !== "DELIVERED" &&
            order.status !== "CANCELLED" &&
            order.status !== "REFUNDED";

          return (
            <div
              key={order.id}
              className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[15px] font-extrabold text-[#00473c]">
                      {order.orderCode}
                    </span>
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
                  </div>
                  <p className="mt-1 text-[14px] font-bold text-[#0e150e]">
                    {order.shippingAddress.recipientName} —{" "}
                    {order.shippingAddress.phone}
                  </p>
                  <p className="text-[13px] text-[#0e150e]/65">
                    {order.shippingAddress.street}, {order.shippingAddress.ward},{" "}
                    {order.shippingAddress.district},{" "}
                    {order.shippingAddress.province}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[20px] font-extrabold text-[#00473c]">
                    {formatCurrency(Number(order.totalAmount))}
                  </p>
                  <p className="text-[12px] text-[#0e150e]/60">
                    {order.payment?.method ?? "COD"} •{" "}
                    {order.payment?.status ?? "PENDING"}
                  </p>
                  <p className="text-[12px] text-[#0e150e]/50">
                    {new Date(order.createdAt).toLocaleString("vi-VN")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#0e150e]/10 pt-3">
                <span className="text-[13px] text-[#0e150e]/70">
                  {order.totalQuantity} sản phẩm
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {nextStatuses.map((next) => (
                    <Button
                      key={next}
                      variant="primary"
                      size="sm"
                      disabled={updateStatusMutation.isPending}
                      onClick={() =>
                        updateStatusMutation.mutate({
                          orderId: order.id,
                          status: next,
                        })
                      }
                    >
                      Chuyển sang {next}
                    </Button>
                  ))}

                  {canCancel && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate(order.id)}
                    >
                      Hủy đơn (Admin)
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {orders.length === 0 && (
          <div className="rounded-[20px] bg-white/70 p-10 text-center text-[#0e150e]/60">
            Không có đơn hàng nào phù hợp.
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-3">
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
