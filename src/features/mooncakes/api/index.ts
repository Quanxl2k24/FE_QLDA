import { api } from "@/lib/fetcher";
import type { ApiResponse, CursorPaginatedData } from "@/types";
import type {
  CategoryDTO,
  MooncakeItem,
  ProductWithVariantsDTO,
} from "../types";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1599785209707-a456fc1337bb?q=80&w=800&auto=format&fit=crop";

export const MOCK_MOONCAKES: MooncakeItem[] = [
  {
    id: "moon-01",
    slug: "golden-yolk-white-lotus",
    name: "Golden Yolk White Lotus",
    brand: "Kinh Đô",
    category: "baked",
    crustDescription: "Traditional golden-brown artisan crust baked with pure peanut oil",
    fillingDescription:
      "Velvety single-origin Xianglian lotus seed paste encasing dual organic salted egg yolks.",
    price: 185000,
    imageUrl: FALLBACK_IMAGE,
    isOnlineOnly: true,
    weightGrams: 180,
    stock: 20,
    variants: [],
    images: [],
  },
];

export function mapProductToMooncakeItem(
  dto: ProductWithVariantsDTO
): MooncakeItem {
  const { product, variants } = dto;
  const activeVariants = variants.filter((v) => v.status === "ACTIVE");
  const primaryVariant = activeVariants[0] ?? variants[0];

  const productImages = product.images ?? [];
  const thumbnailImg =
    productImages.find((img) => img.isThumbnail) ??
    productImages[0] ??
    primaryVariant?.images?.[0];

  const totalStock = variants.reduce((sum, v) => sum + (v.stock ?? 0), 0);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.categoryId ?? "all",
    categoryId: product.categoryId,
    crustDescription: product.brand,
    fillingDescription:
      product.description ??
      "Bánh trung thu thủ công tinh tuyển hương vị truyền thống.",
    price: primaryVariant ? Number(primaryVariant.price) : 0,
    originalPrice: primaryVariant?.originalPrice
      ? Number(primaryVariant.originalPrice)
      : null,
    imageUrl: thumbnailImg?.imageUrl || FALLBACK_IMAGE,
    isOnlineOnly:
      Boolean(primaryVariant?.originalPrice) &&
      Number(primaryVariant.originalPrice) > Number(primaryVariant.price),
    weightGrams: primaryVariant?.weight ?? null,
    stock: totalStock,
    defaultVariantId: primaryVariant?.id,
    variants,
    images: productImages,
  };
}

export interface GetProductsParams {
  cursor?: string;
  limit?: number;
  categorySlug?: string;
  search?: string;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  try {
    const res = await api.get<ApiResponse<CursorPaginatedData<CategoryDTO>>>(
      "/api/v1/categories",
      { params: { limit: 50, status: "ACTIVE" } }
    );
    return res.data?.data ?? [];
  } catch {
    return [];
  }
}

export async function getProducts(
  params?: GetProductsParams
): Promise<{
  items: MooncakeItem[];
  nextCursor: string | null;
  hasNextPage: boolean;
}> {
  const res = await api.get<
    ApiResponse<CursorPaginatedData<ProductWithVariantsDTO>>
  >("/api/v1/products", {
    params: {
      limit: params?.limit ?? 12,
      cursor: params?.cursor,
      categorySlug:
        params?.categorySlug && params.categorySlug !== "all"
          ? params.categorySlug
          : undefined,
      search: params?.search || undefined,
      status: "ACTIVE",
    },
  });

  const payload = res.data;
  return {
    items: (payload?.data ?? []).map(mapProductToMooncakeItem),
    nextCursor: payload?.nextCursor ?? null,
    hasNextPage: payload?.hasNextPage ?? false,
  };
}

export async function getProductDetail(
  idOrSlug: string
): Promise<MooncakeItem | null> {
  try {
    const res = await api.get<
      ApiResponse<{ message?: string; data: ProductWithVariantsDTO }>
    >(`/api/v1/products/${encodeURIComponent(idOrSlug)}`);
    const productData = res.data?.data;
    if (!productData) return null;
    return mapProductToMooncakeItem(productData);
  } catch {
    return null;
  }
}

export async function getMooncakes(): Promise<MooncakeItem[]> {
  try {
    const result = await getProducts({ limit: 12 });
    return result.items;
  } catch {
    return [];
  }
}
