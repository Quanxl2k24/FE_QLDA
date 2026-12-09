export interface CalculatedCartItem {
  cartItemId: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  stock: number;
  unitPrice: number;
  originalPrice: number | null;
  subtotal: number;
  isAvailable: boolean;
  unavailableReason?: "OUT_OF_STOCK" | "INSUFFICIENT_STOCK" | "INACTIVE";
}

export interface CartTotalsResult {
  cartId: string | null;
  totalQuantity: number;
  totalPrice: number;
  totalItems: number;
  items: CalculatedCartItem[];
  hasUnavailableItems: boolean;
}
