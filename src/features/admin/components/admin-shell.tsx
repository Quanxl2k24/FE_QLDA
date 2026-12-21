"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FolderTree,
  LayoutDashboard,
  PackageCheck,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const NAV_ITEMS = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/categories", label: "Danh mục bánh", icon: FolderTree },
  { href: "/admin/products", label: "Sản phẩm bánh", icon: ShoppingBag },
  { href: "/admin/inventory", label: "Tồn kho", icon: Boxes },
  { href: "/admin/orders", label: "Đơn hàng", icon: PackageCheck },
  { href: "/admin/reports", label: "Báo cáo", icon: BarChart3 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isInitialized } = useAuthStore();

  if (isInitialized && !user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <div className="rounded-[24px] border border-[#0e150e]/10 bg-white/80 p-10 text-center shadow-sm">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
            TRUNG TÂM QUẢN LÝ
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold text-[#0e150e]">
            Khu vực Quản trị (Admin)
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#0e150e]/70">
            Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập các chức năng quản lý danh mục, sản phẩm, tồn kho, đơn hàng và báo cáo.
          </p>
          <Button asChild variant="primary" size="lg" className="mt-7">
            <Link href={`/login?redirect=${encodeURIComponent(pathname)}`}>
              Đăng nhập Quản trị viên
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isInitialized && user && !user.roles?.includes("ADMIN")) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <div className="rounded-[24px] border border-red-200 bg-white/85 p-10 text-center shadow-sm">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-red-700">
            403 • KHÔNG CÓ QUYỀN TRUY CẬP
          </p>
          <h1 className="mt-2 text-[28px] font-extrabold text-[#0e150e]">
            Bạn không phải Quản trị viên
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#0e150e]/70">
            Tài khoản khách hàng không được phép truy cập khu vực quản trị hệ thống.
          </p>
          <Button asChild variant="primary" size="lg" className="mt-7">
            <Link href="/">Quay về trang chủ</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-8 lg:px-10">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-[20px] border border-[#0e150e]/10 bg-white/80 p-4 space-y-1.5">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#00473c]">
              QUẢN TRỊ HỆ THỐNG
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-[12px] px-3.5 py-2.5 text-[14px] font-bold transition-colors",
                    isActive
                      ? "bg-[#00473c] text-[#f4f3e7]"
                      : "text-[#0e150e]/80 hover:bg-[#d8e5d6]/50"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
