import { create } from "zustand";
import { api } from "@/lib/fetcher";
import type { ApiResponse } from "@/types";

export interface CartItem {
  id: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: string;
  sku?: string;
  stock?: number;
}

interface ServerCartResponse {
  cartId: string | null;
  data: Array<{
    id: string;
    variantId: string;
    quantity: number;
    variant?: {
      id: string;
      name: string;
      sku: string;
      price: number;
      stock: number;
      product?: {
        name: string;
        images?: Array<{ imageUrl: string }>;
      };
      images?: Array<{ imageUrl: string }>;
    };
  }>;
  summary?: {
    totalItems: number;
    totalQuantity: number;
    totalPrice: number;
  };
}

interface CartStore {
  items: CartItem[];
  serverTotalQuantity: number;
  isSyncing: boolean;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  setServerSummary: (totalQuantity: number) => void;
  syncServerCart: () => Promise<void>;
  addToServerCart: (variantId: string, quantity?: number) => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  serverTotalQuantity: 0,
  isSyncing: false,
  addItem: (newItem) => {
    set((state) => {
      const existing = state.items.find((item) => item.id === newItem.id);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.id === newItem.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }
      return { items: [...state.items, { ...newItem, quantity: 1 }] };
    });
  },
  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },
  updateQuantity: (id, delta) => {
    set((state) => ({
      items: state.items
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null),
    }));
  },
  clearCart: () => set({ items: [], serverTotalQuantity: 0 }),
  setServerSummary: (totalQuantity) =>
    set({ serverTotalQuantity: totalQuantity }),
  syncServerCart: async () => {
    set({ isSyncing: true });
    try {
      const res = await api.get<ApiResponse<ServerCartResponse>>(
        "/api/v1/cart",
        { params: { limit: 50 } }
      );
      const totalQty = res.data?.summary?.totalQuantity ?? 0;
      set({ serverTotalQuantity: totalQty, isSyncing: false });
    } catch {
      set({ isSyncing: false });
    }
  },
  addToServerCart: async (variantId: string, quantity = 1) => {
    await api.post("/api/v1/cart", { variantId, quantity });
    await get().syncServerCart();
  },
  getTotalItems: () => {
    const state = get();
    if (state.serverTotalQuantity > 0) return state.serverTotalQuantity;
    return state.items.reduce((acc, item) => acc + item.quantity, 0);
  },
  getTotalPrice: () => {
    return get().items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
  },
}));
