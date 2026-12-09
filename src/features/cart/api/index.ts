import { api } from "@/lib/fetcher";
import type { ApiResponse } from "@/types";
import type { CartTotalsResult } from "../types";

export async function getCartTotalsApi(
  itemIds?: string[]
): Promise<CartTotalsResult> {
  const res = await api.get<
    ApiResponse<{ message?: string; data: CartTotalsResult }>
  >("/api/v1/cart/totals", {
    params:
      itemIds && itemIds.length > 0
        ? { itemIds: itemIds.join(",") }
        : undefined,
  });

  return (
    res.data?.data ?? {
      cartId: null,
      totalQuantity: 0,
      totalPrice: 0,
      totalItems: 0,
      items: [],
      hasUnavailableItems: false,
    }
  );
}

export async function addToCartApi(variantId: string, quantity = 1) {
  return api.post("/api/v1/cart", { variantId, quantity });
}

export async function updateCartItemQuantityApi(
  cartItemId: string,
  quantity: number
) {
  return api.patch(`/api/v1/cart/${cartItemId}`, { quantity });
}

export async function clearCartApi() {
  return api.delete("/api/v1/cart/clear");
}
