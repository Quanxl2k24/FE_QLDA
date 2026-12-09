export type MooncakeCategory = string;

export interface ProductImageDTO {
  id: string;
  productId: string;
  variantId?: string | null;
  imageUrl: string;
  sortOrder: number;
  isThumbnail: boolean;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  weight?: number | null;
  stock: number;
  status: string;
  images?: ProductImageDTO[];
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  brand: string;
  status: string;
  categoryId?: string | null;
  description?: string | null;
  images?: ProductImageDTO[];
}

export interface ProductWithVariantsDTO {
  product: ProductDTO;
  variants: ProductVariantDTO[];
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: string | null;
  status: string;
}

export interface MooncakeItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: MooncakeCategory;
  categoryId?: string | null;
  crustDescription: string;
  fillingDescription: string;
  price: number;
  originalPrice?: number | null;
  imageUrl: string;
  isOnlineOnly?: boolean;
  weightGrams?: number | null;
  stock: number;
  defaultVariantId?: string;
  variants: ProductVariantDTO[];
  images: ProductImageDTO[];
}
