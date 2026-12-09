"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";
import { updateProfileApi } from "../api";
import { UpdateProfileSchema } from "../schemas";

export function ProfileView() {
  const router = useRouter();
  const { user, isInitialized, fetchMe, setUser, logout } = useAuthStore();
  const clearCart = useCartStore((state) => state.clearCart);

  const [fullName, setFullName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isInitialized) {
      fetchMe();
    }
  }, [isInitialized, fetchMe]);

  const effectiveFullName = fullName ?? user?.fullName ?? "";
  const effectivePhone = phone ?? user?.phone ?? "";

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="text-[16px] text-[#0e150e]/60">Đang tải thông tin...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <h1 className="text-[28px] font-extrabold text-[#0e150e]">
          Bạn chưa đăng nhập
        </h1>
        <p className="mt-2 text-[15px] text-[#0e150e]/70">
          Vui lòng đăng nhập để xem và cập nhật hồ sơ cá nhân.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/login?redirect=/profile">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsed = UpdateProfileSchema.safeParse({
      fullName: effectiveFullName,
      phone: effectivePhone,
    });
    if (!parsed.success) {
      setFeedback({
        type: "error",
        text: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ",
      });
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfileApi(parsed.data);
      if (updated) {
        setUser(updated);
      } else {
        await fetchMe();
      }
      setFeedback({
        type: "success",
        text: "Cập nhật thông tin cá nhân thành công!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Cập nhật thất bại",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    clearCart();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
            HỒ SƠ CỦA BẠN
          </p>
          <h1 className="mt-1 text-[32px] font-extrabold text-[#0e150e]">
            {user.fullName || user.email}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/orders">Đơn hàng của tôi</Link>
          </Button>
          <Button variant="forest" size="sm" onClick={handleLogout}>
            Đăng xuất
          </Button>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-8">
        <div className="mb-6 flex items-center gap-3">
          <Badge variant="sage">{user.status}</Badge>
          <span className="text-[14px] text-[#0e150e]/70">{user.email}</span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
              Họ và tên
            </label>
            <Input
              value={effectiveFullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              required
            />
          </div>

          <div>
            <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
              Số điện thoại
            </label>
            <Input
              value={effectivePhone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0987654321"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-[10px] px-3.5 py-2.5 text-[13px] font-medium ${
                feedback.type === "success"
                  ? "bg-[#d8e5d6] text-[#00473c]"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </form>
      </div>
    </div>
  );
}
