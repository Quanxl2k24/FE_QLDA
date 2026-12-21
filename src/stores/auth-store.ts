import { create } from "zustand";
import { api } from "@/lib/fetcher";
import type { ApiResponse } from "@/types";

export interface AuthUser {
  id: string;
  email: string;
  fullName?: string | null;
  phone?: string | null;
  status: string;
  emailVerified: boolean;
  roles?: string[];
  createdAt?: string;
}

interface AuthStore {
  user: AuthUser | null;
  isInitialized: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  fetchMe: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isInitialized: false,
  isLoading: false,
  setUser: (user) => set({ user, isInitialized: true }),
  fetchMe: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get<ApiResponse<AuthUser>>("/api/v1/user/me");
      const user = res.data ?? null;
      set({ user, isInitialized: true, isLoading: false });
      return user;
    } catch {
      set({ user: null, isInitialized: true, isLoading: false });
      return null;
    }
  },
  logout: async () => {
    try {
      await api.post("/api/v1/auth/logout");
    } catch {
      // Ignore logout API errors when clearing local session
    }
    set({ user: null, isInitialized: true });
  },
}));
