export type ProductStatus = "ACTIVE" | "INACTIVE" | "DRAFT" | "ARCHIVED";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPING"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface AdminCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: string | null;
  status: string;
  createdAt?: string;
}

export interface AdminProductImageDTO {
  id?: string;
  imageUrl: string;
  publicId?: string | null;
  isThumbnail?: boolean;
  sortOrder?: number;
  altText?: string;
}

export interface AdminProductVariantDTO {
  id?: string;
  sku: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  weight?: number | null;
  stock: number;
  status?: string;
  images?: AdminProductImageDTO[];
}

export interface AdminProductDTO {
  id: string;
  name: string;
  slug: string;
  brand: string;
  status: ProductStatus | string;
  categoryId?: string | null;
  description?: string | null;
  images?: AdminProductImageDTO[];
  createdAt?: string;
}

export interface AdminProductWithVariantsDTO {
  product: AdminProductDTO;
  variants: AdminProductVariantDTO[];
}

export interface AdminOrderDTO {
  id: string;
  userId: string;
  orderCode: string;
  status: OrderStatus | string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  totalQuantity: number;
  shippingAddress: {
    recipientName: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    street: string;
    note?: string | null;
  };
  payment?: {
    method: string;
    status: string;
    amount: number;
  } | null;
  items: Array<{
    id: string;
    productName: string;
    variantName?: string | null;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }>;
  createdAt: string;
}

export interface UploadedImageDTO {
  url: string;
  publicId: string;
}
