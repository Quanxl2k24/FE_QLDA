"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  adminCreateCategoryApi,
  adminDeleteCategoryApi,
  adminGetCategoriesApi,
  adminUpdateCategoryApi,
} from "../api";
import { AdminCategorySchema } from "../schemas";
import type { AdminCategoryDTO } from "../types";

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

export function AdminCategoriesView() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [parentId, setParentId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminGetCategoriesApi,
  });

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setStatus("ACTIVE");
    setParentId("");
    setError(null);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const parsed = AdminCategorySchema.safeParse({
        name,
        slug: slug || toSlug(name),
        description,
        status,
        parentId,
      });
      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
      }
      if (editingId) {
        return adminUpdateCategoryApi(editingId, parsed.data);
      }
      return adminCreateCategoryApi(parsed.data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      resetForm();
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Thao tác thất bại");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteCategoryApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Không thể xóa danh mục");
    },
  });

  const startEdit = (cat: AdminCategoryDTO) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setStatus(cat.status === "INACTIVE" ? "INACTIVE" : "ACTIVE");
    setParentId(cat.parentId ?? "");
    setError(null);
  };

  const categories = categoriesQuery.data ?? [];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
          UC 06 • DANH MỤC
        </p>
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Quản lý danh mục bánh
        </h1>
      </div>

      {/* Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          saveMutation.mutate();
        }}
        className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-[#0e150e]">
            {editingId ? "Cập nhật danh mục" : "Thêm danh mục mới"}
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
              Tên danh mục *
            </label>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(toSlug(e.target.value));
              }}
              placeholder="Bánh Trung Thu Nướng"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-bold mb-1.5">Slug *</label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="banh-trung-thu-nuong"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value === "INACTIVE" ? "INACTIVE" : "ACTIVE")
              }
              className="w-full h-11 rounded-[8px] border border-[#0e150e]/20 bg-white px-3 text-[14px]"
            >
              <option value="ACTIVE">ACTIVE (Hiển thị)</option>
              <option value="INACTIVE">INACTIVE (Ẩn)</option>
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-bold mb-1.5">
              Danh mục cha (Tùy chọn)
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full h-11 rounded-[8px] border border-[#0e150e]/20 bg-white px-3 text-[14px]"
            >
              <option value="">-- Không có --</option>
              {categories
                .filter((c) => c.id !== editingId)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-bold mb-1.5">Mô tả</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn về danh mục..."
          />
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
              : "Tạo danh mục"}
        </Button>
      </form>

      {/* Table */}
      <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#d8e5d6]/40 text-[12px] font-bold uppercase text-[#00473c]">
              <tr>
                <th className="px-5 py-3.5">Tên danh mục</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Trạng thái</th>
                <th className="px-5 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0e150e]/10">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#f4f3e7]/50">
                  <td className="px-5 py-3.5 font-bold text-[#0e150e]">
                    {cat.name}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[13px] text-[#0e150e]/70">
                    {cat.slug}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={cat.status === "ACTIVE" ? "lime" : "sand"}>
                      {cat.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-[#00473c] hover:bg-[#d8e5d6]/60 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(cat.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-[#0e150e]/60"
                  >
                    Chưa có danh mục nào.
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
