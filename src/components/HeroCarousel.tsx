"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(
      () => setIndex((prev) => (prev + 1) % banners.length),
      6500
    );
    return () => clearInterval(id);
  }, [banners.length]);

  if (!banners.length) return null;
  const active = banners[index];

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#2D1A0E] via-[#4A2A15] to-[#17382A] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(227,185,103,0.16),transparent_55%)]" />

      <div className="relative mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10 min-h-[360px] sm:min-h-[420px]">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left order-2 lg:order-1">
            {active.badge && (
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#E3B967]">
                {active.badge}
              </p>
            )}
            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.06] tracking-tight text-white">
              {active.title}
            </h1>
            {active.subtitle && (
              <p className="max-w-lg mx-auto lg:mx-0 text-sm sm:text-base leading-relaxed text-white/85">
                {active.subtitle}
              </p>
            )}
            <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                href={active.cta_href || "/collections/products"}
                className="inline-flex items-center justify-center rounded-full bg-[#E3B967] hover:bg-[#F0CE84] px-7 py-3 text-xs sm:text-sm font-bold text-[#143322] shadow-sm transition-colors"
              >
                {active.cta_label || "Order Now"}
              </Link>
              {active.secondary_cta_label && active.secondary_cta_href && (
                <Link
                  href={active.secondary_cta_href}
                  className="inline-flex items-center justify-center rounded-full border border-white/30 hover:border-white px-6 py-3 text-xs sm:text-sm font-semibold text-white transition-colors"
                >
                  {active.secondary_cta_label}
                </Link>
              )}
            </div>
          </div>

          {/* Right Product Display */}
          <div className="lg:col-span-6 flex items-center justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-[4/3.6] rounded-2xl bg-white/95 p-5 sm:p-7 shadow-2xl flex items-center justify-center">
              <img
                key={active.id}
                src={active.image_url}
                alt={active.title}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        {banners.length > 1 && (
          <div className="mt-6 flex items-center justify-center lg:justify-start gap-3">
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + banners.length) % banners.length)
              }
              aria-label="Previous slide"
              className="grid h-8 w-8 place-items-center rounded-full border border-white/25 text-white/80 hover:border-[#E3B967] hover:text-[#E3B967] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? "w-7 bg-[#E3B967]" : "w-2 bg-white/35"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
              aria-label="Next slide"
              className="grid h-8 w-8 place-items-center rounded-full border border-white/25 text-white/80 hover:border-[#E3B967] hover:text-[#E3B967] transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
