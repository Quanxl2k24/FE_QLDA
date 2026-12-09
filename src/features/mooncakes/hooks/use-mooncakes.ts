"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getCategories, getProducts } from "../api";
import type { CategoryDTO, MooncakeCategory, MooncakeItem } from "../types";

export function useMooncakes(
  initialData?: MooncakeItem[],
  initialCategories?: CategoryDTO[]
) {
  const [activeCategory, setActiveCategory] = useState<MooncakeCategory>("all");
  const [search, setSearch] = useState("");

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    initialData: initialCategories,
    staleTime: 5 * 60 * 1000,
  });

  const productsQuery = useQuery({
    queryKey: ["products", activeCategory, search],
    queryFn: async () => {
      const res = await getProducts({
        categorySlug: activeCategory,
        search: search.trim() || undefined,
        limit: 24,
      });
      return res.items;
    },
    initialData:
      activeCategory === "all" && search === "" ? initialData : undefined,
  });

  return {
    ...productsQuery,
    categories: categoriesQuery.data ?? [],
    activeCategory,
    setActiveCategory,
    search,
    setSearch,
    filteredMooncakes: productsQuery.data ?? [],
  };
}
