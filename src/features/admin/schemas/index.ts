import { z } from "zod";

export const AdminCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên danh mục không được để trống")
    .max(150, "Tên danh mục tối đa 150 ký tự"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Slug không được để trống")
    .max(180, "Slug tối đa 180 ký tự"),
  description: z.string().trim().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  parentId: z.string().uuid("parentId phải là UUID v4").optional().or(z.literal("")),
});

export const AdminVariantSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().trim().min(1, "SKU không được để trống").max(100),
  name: z.string().trim().min(1, "Tên biến thể không được để trống").max(150),
  price: z.coerce.number().min(0, "Giá bán phải >= 0"),
  originalPrice: z.coerce.number().min(0).optional(),
  weight: z.coerce.number().int().min(0).optional(),
  stock: z.coerce.number().int().min(0, "Tồn kho phải >= 0"),
  status: z.string().default("ACTIVE"),
});

export const AdminProductSchema = z.object({
  name: z.string().trim().min(1, "Tên sản phẩm không được để trống").max(255),
  slug: z.string().trim().toLowerCase().min(1, "Slug không được để trống").max(280),
  categoryId: z.string().uuid("Vui lòng chọn danh mục hợp lệ").optional().or(z.literal("")),
  brand: z.string().trim().min(1, "Thương hiệu không được để trống").max(100),
  description: z.string().trim().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "DRAFT", "ARCHIVED"]),
  imageUrl: z.string().trim().optional(),
  publicId: z.string().trim().optional(),
  variants: z.array(AdminVariantSchema).min(1, "Cần ít nhất 1 biến thể"),
});

export type AdminCategoryInput = z.infer<typeof AdminCategorySchema>;
export type AdminProductInput = z.infer<typeof AdminProductSchema>;
