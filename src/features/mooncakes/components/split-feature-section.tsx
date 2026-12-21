"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

interface SplitFeatureSectionProps {
  bgVariant?: "sage" | "sand";
}

export function SplitFeatureSection({
  bgVariant = "sage",
}: SplitFeatureSectionProps) {
  const bgClass = bgVariant === "sage" ? "bg-[#d8e5d6]" : "bg-[#e8dcc6]";

  const handleExploreMenu = () => {
    const el = document.getElementById("menu");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      className={`w-full scroll-mt-20 py-20 lg:py-28 ${bgClass}`}
      id="heritage"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col">
            <span className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c]">
              NGUỒN GỐC & NGHỆ THUẬT LÀM BÁNH
            </span>

            <h2 className="mt-3 text-[36px] sm:text-[46px] lg:text-[54px] font-normal leading-[1.08] text-[#0e150e]">
              Gìn giữ hương vị nguyên bản từ những nguyên liệu thuần khiết.
            </h2>

            <div className="mt-8 space-y-6">
              <div>
                <h4 className="text-[18px] font-bold text-[#0e150e]">
                  Hạt sen tuyển chọn ủ chậm 8 giờ
                </h4>
                <p className="mt-1.5 text-[16px] leading-relaxed text-[#0e150e]/80">
                  Sên đều tay cùng đường mạch nha và dầu đậu phộng ép lạnh để giữ trọn độ béo bùi thanh tao.
                </p>
              </div>

              <div>
                <h4 className="text-[18px] font-bold text-[#0e150e]">
                  Trứng muối ủ muối biển 35 ngày
                </h4>
                <p className="mt-1.5 text-[16px] leading-relaxed text-[#0e150e]/80">
                  Lòng đỏ trứng vịt đồng ủ muối khoáng tự nhiên và hấp cùng rượu mai quế lộ thơm nồng.
                </p>
              </div>

              <div>
                <h4 className="text-[18px] font-bold text-[#0e150e]">
                  Không chất bảo quản nhân tạo
                </h4>
                <p className="mt-1.5 text-[16px] leading-relaxed text-[#0e150e]/80">
                  Bánh được nướng mới mỗi ngày theo từng mẻ nhỏ, giữ trọn độ tươi ngon trong 14 ngày.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Button
                type="button"
                variant="forest"
                size="md"
                onClick={handleExploreMenu}
              >
                KHÁM PHÁ THỰC ĐƠN →
              </Button>
            </div>
          </div>

          <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-[20px] shadow-xl">
            <Image
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop"
              alt="Chế biến bánh trung thu thủ công"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
