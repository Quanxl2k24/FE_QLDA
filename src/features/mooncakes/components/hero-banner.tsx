"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function HeroBanner() {
  return (
    <section className="relative h-[82vh] min-h-[560px] w-full overflow-hidden bg-[#0e150e]">
      <Image
        src="https://images.unsplash.com/photo-1599785209707-a456fc1337bb?q=80&w=1920&auto=format&fit=crop"
        alt="Bộ sưu tập Bánh Trung Thu Mùa Trăng Vàng"
        fill
        priority
        className="object-cover object-center opacity-90"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />

      <div className="absolute bottom-8 left-6 right-6 sm:right-auto sm:bottom-12 sm:left-12 lg:bottom-16 lg:left-24 max-w-[600px] rounded-[24px] bg-[#f4f3e7]/95 p-8 sm:p-10 backdrop-blur-md shadow-2xl">
        <span className="block text-[13px] font-bold uppercase tracking-[0.06em] text-[#00473c]">
          MÙA TRĂNG SUM VẦY 2026
        </span>

        <h1 className="mt-3 text-[40px] sm:text-[56px] lg:text-[66px] font-normal leading-[1.02] tracking-[-0.02em] text-[#0e150e]">
          Tinh Hoa Bánh Trung Thu Thủ Công
        </h1>

        <p className="mt-4 text-[16px] leading-relaxed text-[#0e150e]/80">
          Nhân hạt sen trắng xay mịn kết hợp trứng muối ủ thủ công, nướng vàng ươm mỗi sáng sớm với nguyên liệu tự nhiên.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => scrollToSection("menu")}
          >
            ĐẶT BÁNH NGAY
          </Button>

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => scrollToSection("heritage")}
          >
            CÂU CHUYỆN
          </Button>
        </div>
      </div>
    </section>
  );
}
