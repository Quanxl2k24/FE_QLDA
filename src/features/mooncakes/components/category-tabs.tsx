"use client";

import { cn } from "@/lib/utils";
import type { CategoryDTO, MooncakeCategory } from "../types";

interface CategoryTabsProps {
  categories?: CategoryDTO[];
  activeCategory: MooncakeCategory;
  onSelectCategory: (category: MooncakeCategory) => void;
}

export function CategoryTabs({
  categories = [],
  activeCategory,
  onSelectCategory,
}: CategoryTabsProps) {
  const tabs = [
    { id: "all", label: "Tất cả" },
    ...categories.map((c) => ({ id: c.slug, label: c.name })),
  ];

  return (
    <div className="flex w-full overflow-x-auto pb-4 pt-2 no-scrollbar scroll-smooth">
      <div className="flex items-center gap-8 md:gap-10">
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectCategory(tab.id)}
              className={cn(
                "group relative flex flex-col items-center whitespace-nowrap bg-transparent p-0 text-left cursor-pointer transition-opacity",
                isActive ? "opacity-100" : "opacity-45 hover:opacity-75"
              )}
            >
              <span className="text-[24px] md:text-[34px] font-normal leading-[1.05] tracking-tight text-[#0e150e]">
                {tab.label}
              </span>

              <span
                className={cn(
                  "mt-2 h-1.5 w-1.5 rounded-full bg-[#00473c] transition-all duration-300",
                  isActive ? "scale-100 opacity-100" : "scale-0 opacity-0"
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
