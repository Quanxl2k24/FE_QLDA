"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";
import {
  clearCartApi,
  getCartTotalsApi,
  updateCartItemQuantityApi,
} from "../api";

export function useCart() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setServerSummary = useCartStore((state) => state.setServerSummary);

  const cartQuery = useQuery({
    queryKey: ["cart-totals", user?.id],
    queryFn: async () => {
      const data = await getCartTotalsApi();
      setServerSummary(data.totalQuantity);
      return data;
    },
    enabled: Boolean(user),
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: {
      cartItemId: string;
      quantity: number;
    }) => updateCartItemQuantityApi(cartItemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart-totals"] });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: clearCartApi,
    onSuccess: () => {
      setServerSummary(0);
      queryClient.invalidateQueries({ queryKey: ["cart-totals"] });
    },
  });

  return {
    cartQuery,
    updateQuantityMutation,
    clearCartMutation,
  };
}
