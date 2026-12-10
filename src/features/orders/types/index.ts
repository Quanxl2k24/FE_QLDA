export type PaymentMethod = "COD" | "VNPAY" | "MOMO" | "BANK_TRANSFER";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPING"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  note?: string | null;
}

export interface OrderItemDTO {
  id: string;
  orderId: string;
  variantId?: string | null;
  productName: string;
  variantName?: string | null;
  sku?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface OrderPaymentInfo {
  id: string;
  method: PaymentMethod | string;
  status: string;
  amount: number;
  transactionCode?: string | null;
  paidAt?: string | null;
}

export interface OrderStatusHistoryInfo {
  id: string;
  status: OrderStatus | string;
  note?: string | null;
  changedBy?: string | null;
  createdAt: string;
}

export interface OrderDTO {
  id: string;
  userId: string;
  orderCode: string;
  status: OrderStatus | string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  note?: string | null;
  items: OrderItemDTO[];
  totalQuantity: number;
  payment?: OrderPaymentInfo | null;
  histories?: OrderStatusHistoryInfo[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedOrdersDTO {
  orders: OrderDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CheckoutPreviewItem {
  cartItemId?: string;
  variantId: string;
  productName: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface PaymentProcessingResultDTO {
  success: boolean;
  method: string;
  status: string;
  transactionCode?: string | null;
  paymentUrl?: string | null;
  message?: string;
}

export interface CreateOrderResponseDTO {
  order: OrderDTO;
  payment: PaymentProcessingResultDTO;
}

export interface SimulatePaymentResultDTO {
  success: boolean;
  orderId: string;
  orderCode: string;
  orderStatus: string;
  paymentStatus: string;
  transactionCode?: string | null;
  paidAt?: string | null;
  message: string;
}
