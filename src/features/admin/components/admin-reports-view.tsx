"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import {
  adminGetCategoriesApi,
  adminGetOrdersApi,
  adminGetProductsApi,
} from "../api";

export function AdminReportsView() {
  const ordersQuery = useQuery({
    queryKey: ["admin-reports-orders"],
    queryFn: () => adminGetOrdersApi({ limit: 50, page: 1 }),
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminGetProductsApi,
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminGetCategoriesApi,
  });

  const stats = useMemo(() => {
    const orders = ordersQuery.data?.orders ?? [];
    const products = productsQuery.data ?? [];
    const categories = categoriesQuery.data ?? [];

    const validOrders = orders.filter(
      (o) => o.status !== "CANCELLED" && o.status !== "REFUNDED"
    );
    const deliveredOrders = orders.filter((o) => o.status === "DELIVERED");

    const totalRevenue = validOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount),
      0
    );
    const deliveredRevenue = deliveredOrders.reduce(
      (sum, o) => sum + Number(o.totalAmount),
      0
    );

    const statusCounts: Record<string, number> = {};
    for (const o of orders) {
      statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
    }

    let totalStock = 0;
    let totalInventoryValue = 0;
    const lowStockVariants: Array<{
      productName: string;
      variantName: string;
      sku: string;
      stock: number;
    }> = [];

    for (const item of products) {
      for (const v of item.variants) {
        totalStock += v.stock ?? 0;
        totalInventoryValue += (v.stock ?? 0) * Number(v.price ?? 0);
        if ((v.stock ?? 0) <= 10) {
          lowStockVariants.push({
            productName: item.product.name,
            variantName: v.name,
            sku: v.sku,
            stock: v.stock ?? 0,
          });
        }
      }
    }

    return {
      totalOrders: ordersQuery.data?.total ?? orders.length,
      totalRevenue,
      deliveredRevenue,
      statusCounts,
      totalCategories: categories.length,
      totalProducts: products.length,
      totalStock,
      totalInventoryValue,
      lowStockVariants,
    };
  }, [ordersQuery.data, productsQuery.data, categoriesQuery.data]);

  const isLoading =
    ordersQuery.isLoading ||
    productsQuery.isLoading ||
    categoriesQuery.isLoading;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-[20px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
          UC 10 • BÁO CÁO & THỐNG KÊ
        </p>
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Báo cáo hoạt động kinh doanh
        </h1>
      </div>

      {ordersQuery.isError && (
        <div className="rounded-[12px] bg-red-100 px-4 py-3 text-[14px] font-medium text-red-800">
          Không thể tải dữ liệu đơn hàng:{" "}
          {ordersQuery.error instanceof Error
            ? ordersQuery.error.message
            : "Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin)."}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5">
          <p className="text-[12px] font-bold uppercase text-[#0e150e]/60">
            Doanh thu dự kiến
          </p>
          <p className="mt-2 text-[24px] font-extrabold text-[#00473c]">
            {formatCurrency(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-[12px] text-[#0e150e]/60">
            Không tính đơn hủy/hoàn
          </p>
        </div>

        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5">
          <p className="text-[12px] font-bold uppercase text-[#0e150e]/60">
            Doanh thu đã giao
          </p>
          <p className="mt-2 text-[24px] font-extrabold text-[#00473c]">
            {formatCurrency(stats.deliveredRevenue)}
          </p>
          <p className="mt-1 text-[12px] text-[#0e150e]/60">
            Đơn trạng thái DELIVERED
          </p>
        </div>

        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5">
          <p className="text-[12px] font-bold uppercase text-[#0e150e]/60">
            Tổng đơn hàng
          </p>
          <p className="mt-2 text-[24px] font-extrabold text-[#0e150e]">
            {stats.totalOrders}
          </p>
          <p className="mt-1 text-[12px] text-[#0e150e]/60">
            {stats.totalProducts} sản phẩm • {stats.totalCategories} danh mục
          </p>
        </div>

        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5">
          <p className="text-[12px] font-bold uppercase text-[#0e150e]/60">
            Giá trị tồn kho
          </p>
          <p className="mt-2 text-[24px] font-extrabold text-[#0e150e]">
            {formatCurrency(stats.totalInventoryValue)}
          </p>
          <p className="mt-1 text-[12px] text-[#0e150e]/60">
            Tổng {stats.totalStock} bánh trong kho
          </p>
        </div>
      </div>

      {/* Status breakdown + Low stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-6">
          <h2 className="text-[18px] font-bold text-[#0e150e] mb-4">
            Thống kê đơn hàng theo trạng thái
          </h2>
          <div className="space-y-3">
            {Object.entries(stats.statusCounts).map(([st, count]) => (
              <div
                key={st}
                className="flex items-center justify-between rounded-[12px] bg-[#f4f3e7]/80 px-4 py-2.5"
              >
                <Badge variant="sage">{st}</Badge>
                <span className="font-extrabold text-[#0e150e]">
                  {count} đơn
                </span>
              </div>
            ))}
            {Object.keys(stats.statusCounts).length === 0 && (
              <p className="text-[14px] text-[#0e150e]/60">
                Chưa có dữ liệu đơn hàng.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-6">
          <h2 className="text-[18px] font-bold text-[#0e150e] mb-4">
            Cảnh báo sắp hết hàng (≤ 10)
          </h2>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {stats.lowStockVariants.map((item) => (
              <div
                key={item.sku}
                className="flex items-center justify-between rounded-[12px] bg-[#f4f3e7]/80 px-4 py-2.5"
              >
                <div>
                  <p className="text-[14px] font-bold text-[#0e150e]">
                    {item.productName}
                  </p>
                  <p className="text-[12px] text-[#0e150e]/60">
                    {item.variantName} • {item.sku}
                  </p>
                </div>
                <Badge variant={item.stock === 0 ? "sand" : "lime"}>
                  Còn {item.stock}
                </Badge>
              </div>
            ))}
            {stats.lowStockVariants.length === 0 && (
              <p className="text-[14px] text-[#0e150e]/60">
                Tất cả mặt hàng đều còn đủ tồn kho.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
