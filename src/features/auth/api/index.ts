import { api } from "@/lib/fetcher";
import type { ApiResponse } from "@/types";
import type { AuthUser } from "@/stores/auth-store";
import type {
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../schemas";

export async function loginApi(payload: LoginInput) {
  return api.post<ApiResponse<{ message: string }>>(
    "/api/v1/auth/login",
    payload
  );
}

export async function registerApi(
  payload: Pick<RegisterInput, "fullName" | "email" | "password">
) {
  return api.post<ApiResponse<{ message: string; data: AuthUser }>>(
    "/api/v1/user",
    {
      fullName: payload.fullName,
      email: payload.email,
      password: payload.password,
    }
  );
}

export async function logoutApi() {
  return api.post<ApiResponse<{ message: string }>>("/api/v1/auth/logout");
}

export async function forgotPasswordApi(email: string) {
  return api.post<ApiResponse<{ message: string }>>(
    "/api/v1/auth/forgot-password",
    { email }
  );
}

export async function verifyOtpForgotApi(email: string, otp: number) {
  return api.post<ApiResponse<{ token?: string; data?: { token?: string }; message?: string }>>(
    "/api/v1/auth/otp-forgot",
    { email, otp }
  );
}

export async function resendOtpApi(email: string) {
  return api.post<ApiResponse<{ message: string }>>(
    "/api/v1/auth/resend-otp",
    { email }
  );
}

export async function resetPasswordApi(token: string, password: string) {
  return api.post<ApiResponse<{ message: string }>>(
    "/api/v1/auth/rest-password",
    { password },
    { params: { token } }
  );
}

export async function getMeApi() {
  const res = await api.get<ApiResponse<AuthUser>>("/api/v1/user/me");
  return res.data;
}

export async function updateProfileApi(payload: UpdateProfileInput) {
  const body = {
    fullName: payload.fullName,
    phone: payload.phone === "" ? undefined : payload.phone,
  };
  const res = await api.patch<ApiResponse<{ message: string; data: AuthUser }>>(
    "/api/v1/user/me",
    body
  );
  return res.data?.data;
}
