"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { adminGetProductsApi, adminUpdateProductApi } from "../api";
import type { AdminProductWithVariantsDTO } from "../types";

export function AdminInventoryView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = Number(localStorage.getItem("admin_low_stock_threshold"));
      if (!Number.isNaN(saved) && saved >= 1) return saved;
    }
    return 10;
  });
  const [draftStocks, setDraftStocks] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminGetProductsApi,
  });

  const handleThresholdChange = (val: number) => {
    const next = Number.isNaN(val) || val < 1 ? 1 : Math.floor(val);
    setLowStockThreshold(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("admin_low_stock_threshold", String(next));
    }
  };

  const updateStockMutation = useMutation({
    mutationFn: async ({
      item,
      variantId,
      nextStock,
    }: {
      item: AdminProductWithVariantsDTO;
      variantId: string;
      nextStock: number;
    }) => {
      if (!Number.isInteger(nextStock) || nextStock < 0) {
        throw new Error("Số lượng tồn kho không được nhỏ hơn 0");
      }

      const updatedVariants = item.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        price: Number(v.price),
        originalPrice: v.originalPrice ? Number(v.originalPrice) : undefined,
        weight: v.weight ?? undefined,
        stock: v.id === variantId ? nextStock : v.stock,
        status: v.status || "ACTIVE",
      }));

      return adminUpdateProductApi(item.product.id, {
        variants: updatedVariants,
      });
    },
    onSuccess: () => {
      setError(null);
      setFeedback("Đã cập nhật số lượng tồn kho!");
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setTimeout(() => setFeedback(null), 2000);
    },
    onError: (err) => {
      setFeedback(null);
      setError(
        err instanceof Error ? err.message : "Cập nhật tồn kho thất bại"
      );
    },
  });

  const rows = useMemo(() => {
    const products = productsQuery.data ?? [];
    const list: Array<{
      item: AdminProductWithVariantsDTO;
      variant: AdminProductWithVariantsDTO["variants"][number];
    }> = [];

    for (const item of products) {
      for (const variant of item.variants) {
        const matchesSearch =
          !search.trim() ||
          item.product.name.toLowerCase().includes(search.toLowerCase()) ||
          variant.sku.toLowerCase().includes(search.toLowerCase()) ||
          variant.name.toLowerCase().includes(search.toLowerCase());

        const matchesLow = !onlyLowStock || variant.stock <= lowStockThreshold;

        if (matchesSearch && matchesLow) {
          list.push({ item, variant });
        }
      }
    }
    return list;
  }, [productsQuery.data, search, onlyLowStock, lowStockThreshold]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
          UC 08 • KHO HÀNG
        </p>
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Quản lý tồn kho
        </h1>
      </div>

      {/* Filters & Threshold */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-[16px] border border-[#0e150e]/10 bg-white/75 p-4">
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0e150e]/50" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên bánh hoặc SKU..."
            className="pl-10 bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <label className="text-[13px] font-bold text-[#00473c] whitespace-nowrap">
              Ngưỡng cảnh báo:
            </label>
            <Input
              type="number"
              min={1}
              value={lowStockThreshold}
              onChange={(e) => handleThresholdChange(Number(e.target.value))}
              className="w-20 h-9"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#0e150e] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyLowStock}
              onChange={(e) => setOnlyLowStock(e.target.checked)}
              className="h-4 w-4 accent-[#00473c]"
            />
            Chỉ hiện sắp hết hàng (≤ {lowStockThreshold})
          </label>
        </div>
      </div>

      {feedback && (
        <div className="rounded-[12px] bg-[#d8e5d6] px-4 py-2.5 text-[14px] font-medium text-[#00473c]">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-[12px] bg-red-100 px-4 py-2.5 text-[14px] font-medium text-red-800">
          {error}
        </div>
      )}

      <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#d8e5d6]/40 text-[12px] font-bold uppercase text-[#00473c]">
              <tr>
                <th className="px-5 py-3.5">SKU</th>
                <th className="px-5 py-3.5">Sản phẩm / Phân loại</th>
                <th className="px-5 py-3.5">Đơn giá</th>
                <th className="px-5 py-3.5">Trạng thái kho</th>
                <th className="px-5 py-3.5">Điều chỉnh tồn kho</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0e150e]/10">
              {rows.map(({ item, variant }) => {
                const key = variant.id ?? variant.sku;
                const currentStock = draftStocks[key] ?? variant.stock;

                return (
                  <tr key={key} className="hover:bg-[#f4f3e7]/50">
                    <td className="px-5 py-3.5 font-mono text-[12px] text-[#0e150e]/75">
                      {variant.sku}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#0e150e]">
                        {item.product.name}
                      </p>
                      <p className="text-[12px] text-[#0e150e]/60">
                        {variant.name}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#00473c]">
                      {formatCurrency(Number(variant.price))}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          variant.stock === 0
                            ? "sand"
                            : variant.stock <= lowStockThreshold
                              ? "lime"
                              : "sage"
                        }
                      >
                        {variant.stock === 0
                          ? "Hết hàng"
                          : variant.stock <= lowStockThreshold
                            ? `Sắp hết (${variant.stock})`
                            : `Còn ${variant.stock}`}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={currentStock}
                          onChange={(e) =>
                            setDraftStocks((prev) => ({
                              ...prev,
                              [key]: Number(e.target.value),
                            }))
                          }
                          className="w-24 h-9"
                        />
                        <Button
                          type="button"
                          variant="forest"
                          size="sm"
                          disabled={
                            !variant.id || updateStockMutation.isPending
                          }
                          onClick={() => {
                            if (!variant.id) return;
                            updateStockMutation.mutate({
                              item,
                              variantId: variant.id,
                              nextStock: currentStock,
                            });
                          }}
                          className="gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Lưu
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-[#0e150e]/60"
                  >
                    Không tìm thấy mặt hàng nào trong kho.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
