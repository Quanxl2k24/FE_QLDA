import { z } from "zod";

const passwordRule = z
  .string()
  .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
  .max(72, "Mật khẩu tối đa 72 ký tự")
  .regex(
    /^(?=.*[A-Za-z])(?=.*\d).+$/,
    "Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số"
  );

export const LoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập đầy đủ email và mật khẩu")
    .toLowerCase()
    .email("Email không hợp lệ"),
  password: z.string().min(1, "Vui lòng nhập đầy đủ email và mật khẩu"),
});

export const RegisterSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Họ tên tối thiểu 2 ký tự")
      .max(150, "Họ tên tối đa 150 ký tự"),
    email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
    password: passwordRule,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
});

export const VerifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email không hợp lệ"),
  otp: z.coerce
    .number({ message: "Mã OTP phải là số" })
    .int("Mã OTP phải là số nguyên"),
});

export const ResetPasswordSchema = z.object({
  password: passwordRule,
});

export const UpdateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự")
    .max(150, "Họ tên tối đa 150 ký tự"),
  phone: z
    .string()
    .trim()
    .regex(
      /^(0|84|\+84)[3|5|7|8|9][0-9]{8}$/,
      "Số điện thoại không đúng định dạng (VD: 0987654321)"
    )
    .or(z.literal("")),
});

export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
