"use client";

import { Search } from "lucide-react";
import { useMooncakes } from "../hooks/use-mooncakes";
import type { CategoryDTO, MooncakeItem } from "../types";
import { CategoryTabs } from "./category-tabs";
import { ProductCard } from "./product-card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface MooncakesCatalogProps {
  initialData?: MooncakeItem[];
  initialCategories?: CategoryDTO[];
}

export function MooncakesCatalog({
  initialData,
  initialCategories,
}: MooncakesCatalogProps) {
  const {
    filteredMooncakes,
    categories,
    activeCategory,
    setActiveCategory,
    search,
    setSearch,
    isLoading,
  } = useMooncakes(initialData, initialCategories);

  return (
    <section
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 py-20 lg:px-12"
      id="menu"
    >
      <div className="mb-10 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <span className="text-[14px] font-bold uppercase tracking-[0.05em] text-[#00473c]">
            THỰC ĐƠN TINH TUYỂN
          </span>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0e150e]/50" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm bánh trung thu..."
              className="pl-10 bg-white/70"
            />
          </div>
        </div>

        <CategoryTabs
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-square w-full rounded-[20px]" />
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : filteredMooncakes.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMooncakes.map((item) => (
            <ProductCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-[20px] bg-[#d8e5d6]/30 p-8 text-center">
          <p className="text-[18px] text-[#0e150e]/70">
            Chưa tìm thấy sản phẩm phù hợp.
          </p>
          <p className="mt-2 text-[14px] text-[#0e150e]/50">
            Hãy thử chọn danh mục khác hoặc kiểm tra kết nối máy chủ Backend.
          </p>
        </div>
      )}
    </section>
  );
}
