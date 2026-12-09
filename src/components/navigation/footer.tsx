import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-[#0e150e]/10 bg-[#f4f3e7] py-16 text-[#0e150e]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <h3 className="text-[28px] font-extrabold tracking-tight text-[#00473c]">
              {siteConfig.name}
            </h3>
            <p className="mt-4 max-w-md text-[15px] text-[#0e150e]/80 leading-relaxed font-normal">
              {siteConfig.description}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <span className="inline-block h-2 w-2 rounded-full bg-[#00473c]" />
              <span className="text-[12px] uppercase font-bold tracking-widest text-[#0e150e]/70">
                Mùa Trăng Vàng &bull; Bộ Sưu Tập 2026
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c]">
              BỘ SƯU TẬP
            </h4>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/#menu"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Bánh Nướng Truyền Thống →
                </Link>
              </li>
              <li>
                <Link
                  href="/#menu"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Bánh Dẻo Thủ Công →
                </Link>
              </li>
              <li>
                <Link
                  href="/#menu"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Hộp Quà Trung Thu →
                </Link>
              </li>
              <li>
                <Link
                  href="/#menu"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Quà Tặng Doanh Nghiệp →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c]">
              VỀ CHÚNG TÔI
            </h4>
            <ul className="mt-4 space-y-3">
              <li>
                <Link
                  href="/#heritage"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Câu chuyện thương hiệu →
                </Link>
              </li>
              <li>
                <Link
                  href="/#heritage"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Nguyên liệu tinh tuyển →
                </Link>
              </li>
              <li>
                <Link
                  href="/orders"
                  className="text-[15px] hover:underline font-medium text-[#0e150e]"
                >
                  Tra cứu đơn hàng →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between border-t border-[#0e150e]/10 pt-8 sm:flex-row text-[14px] text-[#8c8c82]">
          <p>© 2026 {siteConfig.name}. Bảo lưu mọi quyền.</p>
          <div className="mt-4 flex gap-6 sm:mt-0">
            <span className="hover:text-[#00473c] cursor-pointer">
              Chính sách bảo mật
            </span>
            <span className="hover:text-[#00473c] cursor-pointer">
              Điều khoản sử dụng
            </span>
            <span className="hover:text-[#00473c] cursor-pointer">
              Hướng dẫn bảo quản
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
