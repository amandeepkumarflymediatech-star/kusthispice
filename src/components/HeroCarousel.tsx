"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MoveUpRight } from "lucide-react";
import type { Banner } from "@/lib/types";

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => setIndex(prev => (prev + 1) % banners.length), 6500);
    return () => clearInterval(id);
  }, [banners.length]);
  if (!banners.length) return null;
  const active = banners[index];

  return <section className="relative overflow-hidden bg-[#17382A] text-[#FFF9EC]">
    <div className="pointer-events-none absolute -right-24 -top-28 h-[30rem] w-[30rem] rounded-full border border-[#D9B56C]/20 sm:right-[-5rem] sm:top-[-14rem] sm:h-[50rem] sm:w-[50rem]"/>
    <div className="pointer-events-none absolute -right-12 -top-16 h-[26rem] w-[26rem] rounded-full border border-[#D9B56C]/10 sm:right-[-2rem] sm:top-[-11rem] sm:h-[44rem] sm:w-[44rem]"/>
    <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 sm:py-16 lg:min-h-[610px] lg:grid-cols-[.92fr_1.08fr] lg:gap-12 lg:px-10 lg:py-14">
      <div className="relative z-10 order-2 lg:order-1">
        <div className="mb-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.25em] text-[#E3B967]"><span className="h-px w-7 bg-[#E3B967]"/>{active.badge || "Small batch · Big character"}</div>
        <h1 className="max-w-2xl font-serif-display text-[2.8rem] font-medium leading-[.98] tracking-tight sm:text-6xl lg:text-[5.3rem]">{active.title}</h1>
        {active.subtitle && <p className="mt-6 max-w-lg text-sm leading-7 text-[#D5D9CA] sm:text-base">{active.subtitle}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={active.cta_href || "/shop"} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#E3B967] px-6 text-sm font-bold text-[#17382A] transition hover:bg-[#F0D18D]">{active.cta_label || "Shop now"}<ArrowRight className="h-4 w-4"/></Link>
          {active.secondary_cta_label && active.secondary_cta_href && <Link href={active.secondary_cta_href} className="inline-flex min-h-12 items-center gap-2 px-4 text-sm font-semibold text-[#FFF9EC] transition hover:text-[#E3B967]">{active.secondary_cta_label}<MoveUpRight className="h-4 w-4"/></Link>}
        </div>
        <div className="mt-10 flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[.15em] text-[#B8C7B3]"><span>Farm to kitchen</span><span className="h-1 w-1 rounded-full bg-[#E3B967]"/><span>Nothing to hide</span></div>
        {banners.length > 1 && <div className="mt-8 flex items-center gap-3"><button type="button" onClick={() => setIndex(prev => (prev - 1 + banners.length) % banners.length)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 transition hover:border-[#E3B967] hover:text-[#E3B967]" aria-label="Previous slide"><ChevronLeft className="h-4 w-4"/></button><div className="flex items-center gap-2">{banners.map((b, i) => <button key={b.id} type="button" onClick={() => setIndex(i)} className={`h-1.5 rounded-full transition-all ${i === index ? "w-8 bg-[#E3B967]" : "w-2 bg-white/35"}`} aria-label={`Slide ${i + 1}`}/>)}</div><button type="button" onClick={() => setIndex(prev => (prev + 1) % banners.length)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 transition hover:border-[#E3B967] hover:text-[#E3B967]" aria-label="Next slide"><ChevronRight className="h-4 w-4"/></button></div>}
      </div>
      <div className="relative order-1 lg:order-2">
        <div className="absolute -inset-3 rounded-[48%_48%_44%_44%] border border-[#D9B56C]/35 sm:-inset-5"/>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[48%_48%_44%_44%] bg-[#345643] sm:aspect-[1.18/1]">
          <img key={active.id} src={active.image_url} alt={active.title} className="h-full w-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#17382A]/30 via-transparent to-transparent"/>
        </div>
        <div className="absolute -bottom-3 right-0 grid h-20 w-20 place-items-center rounded-full border border-[#D9B56C]/50 bg-[#17382A] text-center font-serif-display text-sm leading-4 text-[#E3B967] sm:-right-3 sm:h-24 sm:w-24">Pure<br/>by nature</div>
      </div>
    </div>
    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#D9B56C]/70 to-transparent"/>
  </section>;
}
