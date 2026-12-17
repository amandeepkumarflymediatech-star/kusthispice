"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";

const DEFAULT_PANELS = [
  {
    id: 1,
    img: "/images/products/turmeric-powder.jpg",
    bg: "bg-[#2C2112]",
    label: "Sun-Dried Turmeric",
    href: "/products/turmeric-powder",
  },
  {
    id: 2,
    img: "/images/products/garam-masala.jpg",
    bg: "bg-[#1C1917]",
    label: "Roasted Garam Masala",
    href: "/products/garam-masala",
  },
  {
    id: 3,
    img: "/images/products/chilli-powder-ultra-hot.jpg",
    bg: "bg-[#3D1410]",
    label: "Guntur Chilli Heat",
    href: "/products/chilli-powder-ultra-hot",
  },
];

const PANEL_BACKGROUNDS = ["bg-[#2C2112]", "bg-[#1C1917]", "bg-[#3D1410]"];

export function MidPromoBanner({
  banners,
  layout = "slider",
  showcaseHeading = "Grind, Roast, Savour",
}: {
  banners: Banner[];
  layout?: string;
  showcaseHeading?: string;
}) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (layout !== "slider" || banners.length <= 1) return;
    const id = setInterval(
      () => setIndex((prev) => (prev + 1) % banners.length),
      5500
    );
    return () => clearInterval(id);
  }, [banners.length, layout]);

  // Fallback to default 3-panel showcase when admin hasn't added Mid-Page Promo banners yet
  if (banners.length === 0) {
    return (
      <section className="py-8 sm:py-12">
        <div className="relative mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div className="relative rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[280px] sm:min-h-[340px]">
            {DEFAULT_PANELS.map((panel) => (
              <Link
                key={panel.id}
                href={panel.href}
                className={`group relative flex items-center justify-center p-8 ${panel.bg}`}
              >
                <img
                  src={panel.img}
                  alt={panel.label}
                  className="h-48 sm:h-56 w-auto object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/50 backdrop-blur-xs px-3.5 py-1 text-[11px] font-semibold text-white">
                  {panel.label}
                </span>
              </Link>
            ))}

            <div className="pointer-events-none hidden md:flex items-center justify-center absolute inset-x-0 top-6">
              <span className="rounded-full bg-black/55 backdrop-blur-xs px-6 py-2 font-serif-display text-2xl font-bold tracking-wide text-white shadow">
                {showcaseHeading || "Grind, Roast, Savour"}
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Multi-panel Grid layout for Mid-Page Promo / Discount banners
  if (layout === "grid") {
    const visibleBanners = banners.slice(0, 3);
    const colsClass =
      visibleBanners.length === 1
        ? "grid-cols-1"
        : visibleBanners.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

    return (
      <section className="py-8 sm:py-12">
        <div className="relative mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          <div
            className={`relative rounded-2xl overflow-hidden grid ${colsClass} gap-3 sm:gap-4`}
          >
            {visibleBanners.map((b, idx) => {
              const isImageOnly =
                b.badge === "__IMAGE_ONLY__" || !b.title || !b.title.trim();
              const targetHref = b.cta_href || "/collections/products";
              const bgClass = PANEL_BACKGROUNDS[idx % PANEL_BACKGROUNDS.length];

              if (isImageOnly) {
                return (
                  <Link
                    key={b.id}
                    href={targetHref}
                    aria-label={b.cta_label || "View special offer"}
                    className="group relative block rounded-2xl overflow-hidden aspect-[16/8] sm:aspect-[16/9] bg-[#111111]"
                  >
                    <img
                      src={b.image_url}
                      alt={b.subtitle || b.cta_label || "Kusthi Spice Offer"}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                );
              }

              return (
                <Link
                  key={b.id}
                  href={targetHref}
                  className={`group relative rounded-2xl overflow-hidden flex flex-col justify-between p-6 text-white min-h-[280px] ${bgClass}`}
                >
                  <div className="space-y-1.5 text-center">
                    {b.badge && (
                      <span className="inline-block rounded-full bg-[#E3B967] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                        {b.badge}
                      </span>
                    )}
                    <h3 className="font-serif-display text-xl sm:text-2xl font-bold leading-snug">
                      {b.title}
                    </h3>
                    {b.subtitle && (
                      <p className="text-xs text-white/80 line-clamp-2">{b.subtitle}</p>
                    )}
                  </div>

                  <div className="my-4 flex items-center justify-center">
                    <div className="h-36 w-36 rounded-xl bg-white p-2.5 flex items-center justify-center shadow-lg">
                      <img
                        src={b.image_url}
                        alt={b.title}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </div>

                  <div className="text-center">
                    <span className="inline-flex items-center justify-center rounded-full bg-white text-[#111111] group-hover:bg-[#E3B967] px-4 py-1.5 text-[11px] font-bold transition-colors">
                      {b.cta_label || "Shop Offer"} →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // Default: Clickable Slider / Wide Discount Banner inside max-w-[1380px]
  const active = banners[index % banners.length];
  const isImageOnly =
    active.badge === "__IMAGE_ONLY__" || !active.title || !active.title.trim();
  const targetHref = active.cta_href || "/collections/products";

  function prevSlide(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    setIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }

  function nextSlide(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    setIndex((prev) => (prev + 1) % banners.length);
  }

  return (
    <section className="py-8 sm:py-12">
      <div
        className="relative mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 select-none"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || banners.length <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          if (delta > 45) prevSlide();
          else if (delta < -45) nextSlide();
          touchStartX.current = null;
        }}
      >
        <div className="relative rounded-2xl overflow-hidden bg-[#1B1410]">
          {isImageOnly ? (
            <Link
              href={targetHref}
              aria-label={active.cta_label || "View promotion"}
              className="group block relative w-full"
            >
              <div className="relative w-full aspect-[16/7] sm:aspect-[16/5.4] lg:aspect-[16/4.6] max-h-[420px] overflow-hidden">
                <img
                  key={active.id}
                  src={active.image_url}
                  alt={active.subtitle || active.cta_label || "Kusthi Spice Offer Banner"}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                />
              </div>
            </Link>
          ) : (
            <Link
              href={targetHref}
              className="group relative block bg-gradient-to-r from-[#22160F] via-[#342014] to-[#1A130F] text-white px-6 sm:px-12 py-8 sm:py-10"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_50%,rgba(227,185,103,0.18),transparent_55%)]" />
              <div className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-6 sm:gap-8">
                <div className="md:col-span-7 space-y-3 text-center md:text-left order-2 md:order-1">
                  {active.badge && (
                    <span className="inline-block rounded-full bg-[#E3B967] px-3.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#111111]">
                      {active.badge}
                    </span>
                  )}
                  <h2 className="font-serif-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.1] text-white">
                    {active.title}
                  </h2>
                  {active.subtitle && (
                    <p className="max-w-xl mx-auto md:mx-0 text-xs sm:text-sm text-white/85 leading-relaxed">
                      {active.subtitle}
                    </p>
                  )}
                  <div className="pt-1">
                    <span className="inline-flex items-center justify-center rounded-full bg-white group-hover:bg-[#E3B967] px-6 py-2.5 text-xs font-bold text-[#111111] transition-colors">
                      {active.cta_label || "Shop Offer"} →
                    </span>
                  </div>
                </div>

                <div className="md:col-span-5 flex items-center justify-center order-1 md:order-2">
                  <div className="w-full max-w-[220px] sm:max-w-[260px] aspect-[4/3.2] rounded-xl bg-white p-3 sm:p-4 shadow-xl flex items-center justify-center overflow-hidden">
                    <img
                      key={active.id}
                      src={active.image_url}
                      alt={active.title}
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            </Link>
          )}

          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous promo banner"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-black/50 hover:bg-black/80 border border-white/25 text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next promo banner"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-black/50 hover:bg-black/80 border border-white/25 text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-xs">
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Promo slide ${idx + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === index % banners.length
                        ? "w-5 bg-[#E3B967]"
                        : "w-1.5 bg-white/55 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
