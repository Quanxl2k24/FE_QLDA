"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerApi } from "../api";
import { RegisterSchema } from "../schemas";

export function RegisterForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = RegisterSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerApi({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      setSuccess(true);
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đăng ký thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-8 shadow-sm">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
        TẠO TÀI KHOẢN MỚI
      </p>
      <h1 className="mt-2 text-[32px] font-extrabold tracking-tight text-[#0e150e]">
        Đăng ký
      </h1>
      <p className="mt-2 text-[14px] text-[#0e150e]/70">
        Trở thành thành viên để đặt bánh trung thu và nhận ưu đãi mùa trăng.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
            Họ và tên
          </label>
          <Input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nguyễn Văn A"
            required
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
            Email
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
            Mật khẩu
          </label>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự (gồm chữ & số)"
            required
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-[#0e150e] mb-1.5">
            Xác nhận mật khẩu
          </label>
          <Input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu"
            required
          />
        </div>

        {error && (
          <div className="rounded-[10px] bg-red-100 px-3.5 py-2.5 text-[13px] font-medium text-red-800">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-[10px] bg-[#d8e5d6] px-3.5 py-2.5 text-[13px] font-medium text-[#00473c]">
            Đăng ký thành công! Đang chuyển tới trang đăng nhập...
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? "Đang tạo tài khoản..." : "Đăng ký"}
        </Button>
      </form>

      <p className="mt-6 text-center text-[14px] text-[#0e150e]/70">
        Đã có tài khoản?{" "}
        <Link
          href="/login"
          className="font-bold text-[#00473c] underline underline-offset-4"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
