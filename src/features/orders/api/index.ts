import { api } from "@/lib/fetcher";
import type { ApiResponse } from "@/types";
import type { CreateOrderInput } from "../schemas";
import type {
  CheckoutPreviewItem,
  CreateOrderResponseDTO,
  OrderDTO,
  PaginatedOrdersDTO,
  SimulatePaymentResultDTO,
} from "../types";

export async function createOrderApi(
  payload: CreateOrderInput
): Promise<CreateOrderResponseDTO> {
  const res = await api.post<ApiResponse<CreateOrderResponseDTO>>(
    "/api/v1/orders",
    payload
  );
  return res.data;
}

export async function simulatePaymentApi(
  orderId: string,
  action: "SUCCESS" | "FAIL",
  reason?: string
): Promise<SimulatePaymentResultDTO> {
  const res = await api.post<ApiResponse<SimulatePaymentResultDTO>>(
    "/api/v1/payments/simulate",
    {
      orderId,
      action,
      reason: reason || undefined,
    }
  );
  return res.data;
}

export async function getMyOrdersApi(params?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedOrdersDTO> {
  const res = await api.get<ApiResponse<PaginatedOrdersDTO>>(
    "/api/v1/orders/my-orders",
    {
      params: {
        status:
          params?.status && params.status !== "ALL" ? params.status : undefined,
        page: params?.page ?? 1,
        limit: params?.limit ?? 10,
      },
    }
  );

  return (
    res.data ?? {
      orders: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 1,
    }
  );
}

export async function getOrderDetailApi(idOrCode: string): Promise<OrderDTO> {
  const res = await api.get<ApiResponse<OrderDTO>>(
    `/api/v1/orders/${encodeURIComponent(idOrCode)}`
  );
  return res.data;
}

export async function cancelOrderApi(
  orderId: string,
  reason?: string
): Promise<OrderDTO> {
  const res = await api.patch<ApiResponse<OrderDTO>>(
    `/api/v1/orders/${orderId}/cancel`,
    { reason: reason || "Khách hàng yêu cầu hủy đơn" }
  );
  return res.data;
}

export async function getCheckoutCartPreviewApi(
  cartItemIds: string[]
): Promise<{ items: CheckoutPreviewItem[]; totalPrice: number }> {
  const res = await api.get<
    ApiResponse<{
      data?: {
        items?: CheckoutPreviewItem[];
        totalPrice?: number;
      };
    }>
  >("/api/v1/cart/totals", {
    params:
      cartItemIds.length > 0 ? { itemIds: cartItemIds.join(",") } : undefined,
  });

  return {
    items: res.data?.data?.items ?? [],
    totalPrice: res.data?.data?.totalPrice ?? 0,
  };
}
