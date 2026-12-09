"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  forgotPasswordApi,
  resendOtpApi,
  resetPasswordApi,
  verifyOtpForgotApi,
} from "../api";
import {
  ForgotPasswordSchema,
  ResetPasswordSchema,
  VerifyOtpSchema,
} from "../schemas";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const parsed = ForgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Email không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      await forgotPasswordApi(parsed.data.email);
      setInfo("Mã OTP đã được gửi tới email của bạn.");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi OTP");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const parsed = VerifyOtpSchema.safeParse({ email, otp });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "OTP không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyOtpForgotApi(parsed.data.email, parsed.data.otp);
      const token = res.data?.token ?? res.data?.data?.token ?? "";
      if (!token) {
        setError("Không nhận được token đặt lại mật khẩu từ máy chủ.");
        return;
      }
      setResetToken(token);
      setStep("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xác thực OTP thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setInfo(null);
    try {
      await resendOtpApi(email);
      setInfo("Đã gửi lại mã OTP mới.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể gửi lại OTP");
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = ResetPasswordSchema.safeParse({ password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Mật khẩu không hợp lệ");
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPasswordApi(resetToken, parsed.data.password);
      setInfo("Đặt lại mật khẩu thành công! Đang chuyển tới đăng nhập...");
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đặt lại mật khẩu thất bại"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-[24px] border border-[#0e150e]/10 bg-white/75 p-8 shadow-sm">
      <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
        KHÔI PHỤC TÀI KHOẢN
      </p>
      <h1 className="mt-2 text-[30px] font-extrabold tracking-tight text-[#0e150e]">
        Quên mật khẩu
      </h1>

      {step === "email" && (
        <form onSubmit={handleSendEmail} className="mt-6 space-y-4">
          <p className="text-[14px] text-[#0e150e]/70">
            Nhập email đã đăng ký để nhận mã OTP khôi phục mật khẩu.
          </p>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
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
            {isSubmitting ? "Đang gửi..." : "Gửi mã OTP"}
          </Button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
          <p className="text-[14px] text-[#0e150e]/70">
            Nhập mã OTP đã gửi tới <strong>{email}</strong>.
          </p>
          <Input
            type="number"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Nhập mã OTP"
            required
          />
          {info && (
            <div className="rounded-[10px] bg-[#d8e5d6] px-3.5 py-2.5 text-[13px] font-medium text-[#00473c]">
              {info}
            </div>
          )}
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
            {isSubmitting ? "Đang xác thực..." : "Xác thực OTP"}
          </Button>
          <button
            type="button"
            onClick={handleResendOtp}
            className="w-full text-center text-[13px] font-semibold text-[#00473c] hover:underline cursor-pointer"
          >
            Gửi lại mã OTP
          </button>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
          <p className="text-[14px] text-[#0e150e]/70">
            Nhập mật khẩu mới cho tài khoản của bạn.
          </p>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu mới (tối thiểu 8 ký tự, gồm chữ & số)"
            required
          />
          {info && (
            <div className="rounded-[10px] bg-[#d8e5d6] px-3.5 py-2.5 text-[13px] font-medium text-[#00473c]">
              {info}
            </div>
          )}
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
            {isSubmitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-[14px] text-[#0e150e]/70">
        <Link
          href="/login"
          className="font-bold text-[#00473c] underline underline-offset-4"
        >
          Quay lại đăng nhập
        </Link>
      </p>
    </div>
  );
}
