"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const slideRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(
      () => setIndex((prev) => (prev + 1) % banners.length),
      6000
    );
    return () => clearInterval(id);
  }, [banners.length]);

  useEffect(() => {
    if (
      !slideRef.current ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      if (slideRef.current) {
        gsap.fromTo(
          slideRef.current,
          { opacity: 0.35, scale: 1.015 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    });
    return () => ctx.revert();
  }, [index]);

  if (!banners.length) return null;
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
    <section
      data-gsap-skip
      className="relative w-full overflow-hidden bg-[#18120E] select-none"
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
      <div ref={slideRef} className="relative w-full">
        {isImageOnly ? (
          /* Full-Bleed Clickable Graphic Banner Image */
          <Link
            href={targetHref}
            aria-label={active.cta_label || "View featured collection"}
            className="block relative w-full bg-[#111111] group"
          >
            <div className="relative w-full aspect-[16/9] sm:aspect-[16/6.5] lg:aspect-[16/5.2] max-h-[540px] overflow-hidden">
              <img
                key={active.id}
                src={active.image_url}
                alt={active.subtitle || active.cta_label || "Kusthi Spice Banner"}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
              />
            </div>
          </Link>
        ) : (
          /* Clickable Split Editorial Banner */
          <div className="relative bg-gradient-to-r from-[#22150D] via-[#3A2214] to-[#1A1310] text-white">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(227,185,103,0.16),transparent_55%)]" />

            <Link
              href={targetHref}
              className="relative block mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-8 sm:py-12 lg:py-14 group"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 sm:gap-8 lg:gap-10 min-h-[300px] sm:min-h-[380px]">
                {/* Left Copy */}
                <div className="lg:col-span-6 space-y-4 text-center lg:text-left order-2 lg:order-1">
                  {active.badge && (
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.24em] text-[#E3B967]">
                      {active.badge}
                    </p>
                  )}
                  <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] tracking-tight text-white">
                    {active.title}
                  </h1>
                  {active.subtitle && (
                    <p className="max-w-lg mx-auto lg:mx-0 text-xs sm:text-base leading-relaxed text-white/85">
                      {active.subtitle}
                    </p>
                  )}
                  <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                    <span className="inline-flex items-center justify-center rounded-full bg-[#E3B967] group-hover:bg-[#F0CE84] px-7 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-[#111111] shadow-sm transition-colors">
                      {active.cta_label || "Order Now"}
                    </span>
                  </div>
                </div>

                {/* Right Banner Visual */}
                <div className="lg:col-span-6 flex items-center justify-center order-1 lg:order-2">
                  <div className="relative w-full max-w-[260px] sm:max-w-[360px] lg:max-w-[410px] aspect-[4/3.4] rounded-2xl bg-white/95 p-4 sm:p-6 shadow-2xl flex items-center justify-center overflow-hidden">
                    <img
                      key={active.id}
                      src={active.image_url}
                      alt={active.title}
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            </Link>
          </div>
        )}
      </div>

      {/* Carousel Edge Arrows */}
      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous banner"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-black/45 hover:bg-black/75 border border-white/25 text-white backdrop-blur-xs transition-all"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banner"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-black/45 hover:bg-black/75 border border-white/25 text-white backdrop-blur-xs transition-all"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Bottom Dots */}
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-xs">
            {banners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIndex(i);
                }}
                aria-label={`Banner slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-7 bg-[#E3B967]" : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
