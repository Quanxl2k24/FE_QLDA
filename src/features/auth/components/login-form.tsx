"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/stores/auth-store";
import { useCartStore } from "@/stores/cart-store";
import { loginApi } from "../api";
import { LoginSchema } from "../schemas";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");

  const fetchMe = useAuthStore((state) => state.fetchMe);
  const syncServerCart = useCartStore((state) => state.syncServerCart);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = LoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      await loginApi(parsed.data);
      const me = await fetchMe();
      await syncServerCart();
      const targetUrl =
        explicitRedirect || (me?.roles?.includes("ADMIN") ? "/admin" : "/");
      router.push(targetUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng nhập thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-8 shadow-sm">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
        TÀI KHOẢN THÀNH VIÊN
      </p>
      <h1 className="mt-2 text-[32px] font-extrabold tracking-tight text-[#0e150e]">
        Đăng nhập
      </h1>
      <p className="mt-2 text-[14px] text-[#0e150e]/70">
        Đăng nhập để đồng bộ giỏ hàng và theo dõi đơn hàng của bạn.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-[13px] font-bold text-[#0e150e]">
              Mật khẩu
            </label>
            <Link
              href="/forgot-password"
              className="text-[12px] font-semibold text-[#00473c] hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu của bạn"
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
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
        </Button>
      </form>

      <p className="mt-6 text-center text-[14px] text-[#0e150e]/70">
        Chưa có tài khoản?{" "}
        <Link
          href="/register"
          className="font-bold text-[#00473c] underline underline-offset-4"
        >
          Đăng ký ngay
        </Link>
      </p>
    </div>
  );
}
