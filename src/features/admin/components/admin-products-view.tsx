"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import {
  adminCreateProductApi,
  adminDeleteProductApi,
  adminGetCategoriesApi,
  adminGetProductsApi,
  adminUpdateProductApi,
  adminUploadImageApi,
} from "../api";
import { AdminProductSchema } from "../schemas";
import type {
  AdminProductVariantDTO,
  AdminProductWithVariantsDTO,
  ProductStatus,
} from "../types";

function toSlug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const EMPTY_VARIANT: AdminProductVariantDTO = {
  sku: "",
  name: "",
  price: 150000,
  originalPrice: 0,
  weight: 180,
  stock: 50,
  status: "ACTIVE",
};

export function AdminProductsView() {
  const queryClient = useQueryClient();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [brand, setBrand] = useState("Kinh Đô");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<ProductStatus>("ACTIVE");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [publicId, setPublicId] = useState("");
  const [variants, setVariants] = useState<AdminProductVariantDTO[]>([
    { ...EMPTY_VARIANT },
  ]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminGetCategoriesApi,
  });

  const productsQuery = useQuery({
    queryKey: ["admin-products"],
    queryFn: adminGetProductsApi,
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setBrand("Kinh Đô");
    setCategoryId("");
    setStatus("ACTIVE");
    setDescription("");
    setImageUrl("");
    setPublicId("");
    setVariants([{ ...EMPTY_VARIANT }]);
    setError(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setError(null);
    try {
      const uploaded = await adminUploadImageApi(file);
      if (uploaded.url) {
        setImageUrl(uploaded.url);
        setPublicId(uploaded.publicId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload ảnh thất bại");
    } finally {
      setIsUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = AdminProductSchema.safeParse({
        name,
        slug: slug || toSlug(name),
        categoryId,
        brand,
        description,
        status,
        imageUrl,
        publicId,
        variants,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
      }
      if (editingId) {
        return adminUpdateProductApi(editingId, parsed.data);
      }
      return adminCreateProductApi(parsed.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      resetForm();
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Lưu sản phẩm thất bại");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteProductApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Xóa sản phẩm thất bại");
    },
  });

  const startEdit = (item: AdminProductWithVariantsDTO) => {
    const p = item.product;
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setBrand(p.brand);
    setCategoryId(p.categoryId ?? "");
    setStatus((p.status as ProductStatus) || "ACTIVE");
    setDescription(p.description ?? "");
    const thumb = p.images?.[0];
    setImageUrl(thumb?.imageUrl ?? "");
    setPublicId(thumb?.publicId ?? "");
    setVariants(
      item.variants.length > 0
        ? item.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            name: v.name,
            price: Number(v.price),
            originalPrice: v.originalPrice ? Number(v.originalPrice) : 0,
            weight: v.weight ?? 180,
            stock: v.stock,
            status: v.status ?? "ACTIVE",
          }))
        : [{ ...EMPTY_VARIANT }]
    );
    setError(null);
  };

  const updateVariantField = (
    idx: number,
    field: keyof AdminProductVariantDTO,
    value: string | number
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );
  };

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
          UC 07 • SẢN PHẨM
        </p>
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Quản lý sản phẩm bánh
        </h1>
      </div>

      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          saveMutation.mutate();
        }}
        className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-[#0e150e]">
            {editingId ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
          </h2>
          {editingId && (
            <Button type="button" variant="outline" size="sm" onClick={resetForm}>
              Hủy sửa
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Tên bánh *
            </label>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(toSlug(e.target.value));
              }}
              placeholder="Bánh Trung Thu Thập Cẩm Gà Quay"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-bold mb-1.5">Slug *</label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="banh-trung-thu-thap-cam-ga-quay"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Danh mục
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full h-11 rounded-[8px] border border-[#0e150e]/20 bg-white px-3 text-[14px]"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Thương hiệu *
            </label>
            <Input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProductStatus)}
              className="w-full h-11 rounded-[8px] border border-[#0e150e]/20 bg-white px-3 text-[14px]"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="DRAFT">DRAFT</option>
              <option value="ARCHIVED">ARCHIVED</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-bold mb-1.5">Mô tả</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả hương vị, thành phần bánh..."
          />
        </div>

        {/* Image Upload or URL */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              URL hình ảnh đại diện
            </label>
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="inline-flex items-center gap-2 rounded-full border-2 border-[#00473c] px-4 py-2 text-[13px] font-bold text-[#00473c] cursor-pointer hover:bg-[#00473c] hover:text-[#f4f3e7] transition-colors">
              <Upload className="h-4 w-4" />
              {isUploading ? "Đang upload..." : "Upload ảnh lên Cloudinary"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>
        </div>

        {/* Variants */}
        <div className="space-y-3 border-t border-[#0e150e]/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-bold text-[#00473c]">
              Phân loại / Biến thể sản phẩm *
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setVariants((prev) => [...prev, { ...EMPTY_VARIANT }])
              }
            >
              + Thêm biến thể
            </Button>
          </div>

          {variants.map((v, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 gap-3 rounded-[14px] bg-[#f4f3e7]/70 p-4 sm:grid-cols-6 items-end"
            >
              <div>
                <label className="block text-[11px] font-bold mb-1">SKU *</label>
                <Input
                  value={v.sku}
                  onChange={(e) =>
                    updateVariantField(idx, "sku", e.target.value)
                  }
                  placeholder="KD-TC-150"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Tên phân loại *
                </label>
                <Input
                  value={v.name}
                  onChange={(e) =>
                    updateVariantField(idx, "name", e.target.value)
                  }
                  placeholder="150g - 1 trứng"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Giá bán *
                </label>
                <Input
                  type="number"
                  value={v.price}
                  onChange={(e) =>
                    updateVariantField(idx, "price", Number(e.target.value))
                  }
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Trọng lượng (g)
                </label>
                <Input
                  type="number"
                  value={v.weight ?? 0}
                  onChange={(e) =>
                    updateVariantField(idx, "weight", Number(e.target.value))
                  }
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">
                  Tồn kho *
                </label>
                <Input
                  type="number"
                  value={v.stock}
                  onChange={(e) =>
                    updateVariantField(idx, "stock", Number(e.target.value))
                  }
                  required
                />
              </div>
              <div>
                {variants.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="w-full"
                  >
                    Xóa
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="rounded-[10px] bg-red-100 px-3.5 py-2.5 text-[13px] font-medium text-red-800">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          disabled={saveMutation.isPending}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          {saveMutation.isPending
            ? "Đang lưu..."
            : editingId
              ? "Lưu cập nhật"
              : "Tạo sản phẩm"}
        </Button>
      </form>

      {/* Products table */}
      <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#d8e5d6]/40 text-[12px] font-bold uppercase text-[#00473c]">
              <tr>
                <th className="px-5 py-3.5">Sản phẩm</th>
                <th className="px-5 py-3.5">Biến thể / Giá</th>
                <th className="px-5 py-3.5">Tổng tồn kho</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0e150e]/10">
              {products.map((item) => {
                const p = item.product;
                const totalStock = item.variants.reduce(
                  (sum, v) => sum + (v.stock ?? 0),
                  0
                );
                const firstPrice = item.variants[0]?.price ?? 0;
                const thumb = p.images?.[0]?.imageUrl;

                return (
                  <tr key={p.id} className="hover:bg-[#f4f3e7]/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {thumb && (
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[8px] bg-[#d8e5d6]/40">
                            <Image
                              src={thumb}
                              alt={p.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-[#0e150e]">{p.name}</p>
                          <p className="text-[12px] text-[#0e150e]/60">
                            {p.brand} • {p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#00473c]">
                        {formatCurrency(Number(firstPrice))}
                      </p>
                      <p className="text-[12px] text-[#0e150e]/60">
                        {item.variants.length} phân loại
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-bold">{totalStock}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={p.status === "ACTIVE" ? "lime" : "sand"}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#00473c] hover:bg-[#d8e5d6]/60 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Sửa
                      </button>
                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
              {products.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-[#0e150e]/60"
                  >
                    Chưa có sản phẩm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
