import { api, apiClient } from "@/lib/fetcher";
import type { ApiResponse, CursorPaginatedData } from "@/types";
import type { AdminCategoryInput, AdminProductInput } from "../schemas";
import type {
  AdminCategoryDTO,
  AdminOrderDTO,
  AdminProductWithVariantsDTO,
  OrderStatus,
  UploadedImageDTO,
} from "../types";

// --- CATEGORIES ---
export async function adminGetCategoriesApi(): Promise<AdminCategoryDTO[]> {
  const res = await api.get<
    ApiResponse<CursorPaginatedData<AdminCategoryDTO>>
  >("/api/v1/categories", { params: { limit: 100 } });
  return res.data?.data ?? [];
}

export async function adminCreateCategoryApi(payload: AdminCategoryInput) {
  return api.post<ApiResponse<AdminCategoryDTO>>("/api/v1/category", {
    name: payload.name,
    slug: payload.slug,
    description: payload.description || undefined,
    status: payload.status,
    parentId: payload.parentId || undefined,
  });
}

export async function adminUpdateCategoryApi(
  id: string,
  payload: AdminCategoryInput
) {
  return api.patch<ApiResponse<AdminCategoryDTO>>(`/api/v1/category/${id}`, {
    name: payload.name,
    slug: payload.slug,
    description: payload.description || undefined,
    status: payload.status,
    parentId: payload.parentId || undefined,
  });
}

export async function adminDeleteCategoryApi(id: string) {
  return api.delete<ApiResponse<unknown>>(`/api/v1/category/${id}`);
}

// --- UPLOAD ---
export async function adminUploadImageApi(
  file: File
): Promise<UploadedImageDTO> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "mooncake/products");

  const res = await apiClient.post<
    ApiResponse<{
      message?: string;
      data?: { url?: string; secure_url?: string; publicId?: string; public_id?: string };
    }>
  >("/api/v1/upload/image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  const payload = res.data?.data?.data;
  return {
    url: payload?.secure_url ?? payload?.url ?? "",
    publicId: payload?.publicId ?? payload?.public_id ?? "",
  };
}

export async function adminUploadMultipleImagesApi(
  files: File[]
): Promise<UploadedImageDTO[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  formData.append("folder", "mooncake/products");

  const res = await apiClient.post<
    ApiResponse<{
      message?: string;
      data?: Array<{
        url?: string;
        secure_url?: string;
        publicId?: string;
        public_id?: string;
      }>;
    }>
  >("/api/v1/upload/images", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  const list = res.data?.data?.data ?? [];
  return list.map((item) => ({
    url: item.secure_url ?? item.url ?? "",
    publicId: item.publicId ?? item.public_id ?? "",
  }));
}

export async function adminDeleteUploadedImageApi(publicId: string) {
  return api.delete("/api/v1/upload", { data: { publicId } });
}

// --- PRODUCTS & INVENTORY ---
export async function adminGetProductsApi(): Promise<
  AdminProductWithVariantsDTO[]
> {
  const res = await api.get<
    ApiResponse<CursorPaginatedData<AdminProductWithVariantsDTO>>
  >("/api/v1/products", { params: { limit: 100 } });
  return res.data?.data ?? [];
}

export async function adminCreateProductApi(payload: AdminProductInput) {
  const images =
    payload.images && payload.images.length > 0
      ? payload.images.map((img, idx) => ({
          imageUrl: img.imageUrl,
          publicId: img.publicId || undefined,
          isThumbnail: img.isThumbnail,
          sortOrder: idx,
        }))
      : undefined;

  return api.post("/api/v1/products", {
    name: payload.name,
    slug: payload.slug,
    categoryId: payload.categoryId || undefined,
    brand: payload.brand,
    description: payload.description || undefined,
    status: payload.status,
    images,
    variants: payload.variants.map((v) => ({
      sku: v.sku,
      name: v.name,
      price: Number(v.price),
      originalPrice:
        v.originalPrice !== undefined && v.originalPrice > 0
          ? Number(v.originalPrice)
          : undefined,
      weight: v.weight !== undefined ? Number(v.weight) : undefined,
      stock: Number(v.stock),
      status: v.status || "ACTIVE",
    })),
  });
}

export async function adminUpdateProductApi(
  id: string,
  payload: Partial<AdminProductInput>
) {
  const images =
    payload.images && payload.images.length > 0
      ? payload.images.map((img, idx) => ({
          imageUrl: img.imageUrl,
          publicId: img.publicId || undefined,
          isThumbnail: img.isThumbnail,
          sortOrder: idx,
        }))
      : undefined;

  return api.patch(`/api/v1/products/${id}`, {
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
    ...(payload.categoryId !== undefined
      ? { categoryId: payload.categoryId || undefined }
      : {}),
    ...(payload.brand !== undefined ? { brand: payload.brand } : {}),
    ...(payload.description !== undefined
      ? { description: payload.description }
      : {}),
    ...(payload.status !== undefined ? { status: payload.status } : {}),
    ...(images ? { images } : {}),
    ...(payload.variants
      ? {
          variants: payload.variants.map((v) => ({
            ...(v.id ? { id: v.id } : {}),
            sku: v.sku,
            name: v.name,
            price: Number(v.price),
            originalPrice:
              v.originalPrice !== undefined && v.originalPrice > 0
                ? Number(v.originalPrice)
                : undefined,
            weight: v.weight !== undefined ? Number(v.weight) : undefined,
            stock: Number(v.stock),
            status: v.status || "ACTIVE",
          })),
        }
      : {}),
  });
}

export async function adminDeleteProductApi(id: string) {
  return api.delete(`/api/v1/products/${id}`);
}

// --- ORDERS ---
export async function adminGetOrdersApi(params?: {
  search?: string;
  status?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: AdminOrderDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const res = await api.get<
    ApiResponse<{
      orders: AdminOrderDTO[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>
  >("/api/v1/orders/admin/list", {
    params: {
      search: params?.search || undefined,
      status:
        params?.status && params.status !== "ALL" ? params.status : undefined,
      fromDate: params?.fromDate || undefined,
      toDate: params?.toDate || undefined,
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
    },
  });

  return (
    res.data ?? {
      orders: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    }
  );
}

export async function adminGetOrderStatisticsApi(params?: {
  fromDate?: string;
  toDate?: string;
  categoryId?: string;
}): Promise<{
  totalOrders: number;
  totalRevenue: number;
  deliveredRevenue: number;
  statusCounts: Record<string, number>;
  dailyChart: Array<{ date: string; revenue: number; count: number }>;
}> {
  const res = await api.get<
    ApiResponse<{
      totalOrders: number;
      totalRevenue: number;
      deliveredRevenue: number;
      statusCounts: Record<string, number>;
      dailyChart: Array<{ date: string; revenue: number; count: number }>;
    }>
  >("/api/v1/orders/admin/statistics", {
    params: {
      fromDate: params?.fromDate || undefined,
      toDate: params?.toDate || undefined,
      categoryId:
        params?.categoryId && params.categoryId !== "ALL"
          ? params.categoryId
          : undefined,
    },
  });

  return (
    res.data ?? {
      totalOrders: 0,
      totalRevenue: 0,
      deliveredRevenue: 0,
      statusCounts: {},
      dailyChart: [],
    }
  );
}

export async function adminUpdateOrderStatusApi(
  orderId: string,
  status: OrderStatus,
  note?: string
) {
  return api.patch(`/api/v1/orders/${orderId}/status`, {
    status,
    note: note || undefined,
  });
}

export async function adminCancelOrderApi(orderId: string, reason?: string) {
  return api.patch(`/api/v1/orders/admin/${orderId}/cancel`, {
    reason: reason || "Quản trị viên hủy đơn hàng",
  });
}
