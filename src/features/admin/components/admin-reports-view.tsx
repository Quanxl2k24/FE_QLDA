"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import {
  adminGetCategoriesApi,
  adminGetOrdersApi,
  adminGetProductsApi,
} from "../api";

/**
 * Format date string into YYYY-MM-DD strictly in Vietnam timezone (UTC+7)
 */
function toVietnamDateKey(isoOrDate: string | Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(isoOrDate));
}

function getDaysAgoDateKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return toVietnamDateKey(d);
}

export function AdminReportsView() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [categoryId, setCategoryId] = useState("ALL");

  const isInvalidDateRange = Boolean(
    fromDate && toDate && fromDate > toDate
  );

  // Convert local YYYY-MM-DD (UTC+7) to ISO boundaries
  const fromIso = fromDate ? `${fromDate}T00:00:00.000+07:00` : undefined;
  const toIso = toDate ? `${toDate}T23:59:59.999+07:00` : undefined;

  const ordersQuery = useQuery({
    queryKey: ["admin-reports-orders", fromIso, toIso],
    queryFn: () =>
      adminGetOrdersApi({
        fromDate: fromIso,
        toDate: toIso,
        limit: 50,
        page: 1,
      }),
    enabled: !isInvalidDateRange,
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminGetProductsApi,
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminGetCategoriesApi,
  });

  const applyPreset = (days: number | null) => {
    if (days === null) {
      setFromDate("");
      setToDate("");
      return;
    }
    setFromDate(getDaysAgoDateKey(days));
    setToDate(toVietnamDateKey(new Date()));
  };

  const stats = useMemo(() => {
    const rawOrders = ordersQuery.data?.orders ?? [];
    const rawProducts = productsQuery.data ?? [];
    const categories = categoriesQuery.data ?? [];

    // Map productName -> categoryId for category filtering on order items
    const productCategoryByName = new Map<string, string>();
    for (const p of rawProducts) {
      if (p.product.categoryId) {
        productCategoryByName.set(p.product.name, p.product.categoryId);
      }
    }

    const filteredProducts =
      categoryId === "ALL"
        ? rawProducts
        : rawProducts.filter((p) => p.product.categoryId === categoryId);

    const orders =
      categoryId === "ALL"
        ? rawOrders
        : rawOrders.filter((o) =>
            o.items?.some(
              (item) => productCategoryByName.get(item.productName) === categoryId
            )
          );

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

    // Group revenue by Vietnam calendar date (UTC+7)
    const dailyMap = new Map<string, { revenue: number; count: number }>();
    for (const o of validOrders) {
      const dateKey = toVietnamDateKey(o.createdAt);
      const prev = dailyMap.get(dateKey) ?? { revenue: 0, count: 0 };
      dailyMap.set(dateKey, {
        revenue: prev.revenue + Number(o.totalAmount),
        count: prev.count + 1,
      });
    }

    const dailyChart = Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, val]) => ({ date, ...val }));

    const maxDailyRevenue = Math.max(
      1,
      ...dailyChart.map((d) => d.revenue)
    );

    let totalStock = 0;
    let totalInventoryValue = 0;
    const lowStockVariants: Array<{
      productName: string;
      variantName: string;
      sku: string;
      stock: number;
    }> = [];

    for (const item of filteredProducts) {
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
      totalOrders: orders.length,
      totalRevenue,
      deliveredRevenue,
      statusCounts,
      dailyChart,
      maxDailyRevenue,
      totalCategories: categories.length,
      totalProducts: filteredProducts.length,
      totalStock,
      totalInventoryValue,
      lowStockVariants,
      categories,
    };
  }, [ordersQuery.data, productsQuery.data, categoriesQuery.data, categoryId]);

  const isLoading =
    (!isInvalidDateRange && ordersQuery.isLoading) ||
    productsQuery.isLoading ||
    categoriesQuery.isLoading;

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

      {/* Filters Bar */}
      <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#00473c] mr-2">
            <Calendar className="h-4 w-4" />
            Lọc nhanh:
          </span>
          <Button
            type="button"
            variant={!fromDate && !toDate ? "forest" : "outline"}
            size="sm"
            onClick={() => applyPreset(null)}
          >
            Tất cả
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(6)}
          >
            7 ngày qua
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset(29)}
          >
            30 ngày qua
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[12px] font-bold text-[#0e150e]/75 mb-1">
              Từ ngày
            </label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#0e150e]/75 mb-1">
              Đến ngày
            </label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#0e150e]/75 mb-1">
              Danh mục bánh
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-12 rounded-[8px] border border-[#8c8c82] bg-white px-3 text-[15px] text-[#0e150e]"
            >
              <option value="ALL">Tất cả danh mục</option>
              {stats.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isInvalidDateRange && (
          <div className="flex items-center gap-2 rounded-[10px] bg-red-100 px-4 py-2.5 text-[13px] font-semibold text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Ngày bắt đầu không được lớn hơn ngày kết thúc. Vui lòng chọn lại khoảng ngày hợp lệ.
          </div>
        )}
      </div>

      {ordersQuery.isError && !isInvalidDateRange && (
        <div className="rounded-[12px] bg-red-100 px-4 py-3 text-[14px] font-medium text-red-800">
          Không thể tải dữ liệu đơn hàng:{" "}
          {ordersQuery.error instanceof Error
            ? ordersQuery.error.message
            : "Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin)."}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-[20px]" />
          ))}
        </div>
      ) : (
        <>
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

          {/* Daily Revenue Chart (UTC+7) */}
          <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-[#00473c]" />
                <h2 className="text-[18px] font-bold text-[#0e150e]">
                  Biểu đồ doanh thu theo ngày (UTC+7)
                </h2>
              </div>
              <span className="text-[12px] text-[#0e150e]/60">
                {stats.dailyChart.length} ngày có giao dịch
              </span>
            </div>

            {stats.dailyChart.length === 0 ? (
              <div className="rounded-[14px] bg-[#f4f3e7] py-10 text-center">
                <p className="text-[15px] font-semibold text-[#0e150e]/65">
                  Chưa có dữ liệu thống kê trong khoảng thời gian đã chọn.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.dailyChart.map((d) => {
                  const pct = Math.max(
                    6,
                    Math.round((d.revenue / stats.maxDailyRevenue) * 100)
                  );
                  return (
                    <div key={d.date} className="space-y-1">
                      <div className="flex justify-between text-[13px]">
                        <span className="font-mono font-bold text-[#0e150e]">
                          {d.date} ({d.count} đơn)
                        </span>
                        <span className="font-extrabold text-[#00473c]">
                          {formatCurrency(d.revenue)}
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-[#d8e5d6]/50 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#00473c] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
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
                    Chưa có dữ liệu thống kê.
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
        </>
      )}
    </div>
  );
}
