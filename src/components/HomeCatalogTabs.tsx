"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ProductCard } from "./ProductCard";
import type { Category, Product } from "@/lib/types";

export function HomeCatalogTabs({
  categories,
  products,
  title = "Discover Your Next Favourite",
  defaultTabLabel = "Bestsellers",
  defaultFilter = "bestseller",
  limit = 8,
  ctaLabel = "View All",
}: {
  categories: Category[];
  products: Product[];
  title?: string;
  defaultTabLabel?: string;
  defaultFilter?: string;
  limit?: number;
  ctaLabel?: string;
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleProducts = useMemo(() => {
    const safeLimit = Math.max(1, Number.isFinite(limit) ? limit : 8);
    if (activeSlug === "all") {
      if (defaultFilter === "bestseller") {
        const best = products.filter((p) => p.is_bestseller === 1);
        return (best.length > 0 ? best : products).slice(0, safeLimit);
      }
      if (defaultFilter === "featured") {
        const feat = products.filter((p) => p.is_featured === 1);
        return (feat.length > 0 ? feat : products).slice(0, safeLimit);
      }
      return products.slice(0, safeLimit);
    }
    return products
      .filter((p) => p.category_slug === activeSlug)
      .slice(0, safeLimit);
  }, [activeSlug, products, defaultFilter, limit]);

  useEffect(() => {
    if (
      !gridRef.current ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      if (gridRef.current && gridRef.current.children.length > 0) {
        gsap.fromTo(
          gridRef.current.children,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: 0.045,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, gridRef);
    return () => ctx.revert();
  }, [activeSlug]);

  const viewAllHref =
    activeSlug === "all" ? "/collections/products" : `/collections/${activeSlug}`;

  return (
    <section className="bg-white py-10 sm:py-16">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <h2 className="text-center font-serif-display text-2xl sm:text-3xl font-bold text-[#111111]">
          {title}
        </h2>

        {/* Centered Icon + Label Tabs (Edge-to-edge scrollable on mobile/tablet) */}
        <div className="mt-6 sm:mt-7 -mx-4 px-4 sm:mx-0 sm:px-0 flex items-center justify-start sm:justify-center gap-5 sm:gap-9 overflow-x-auto scrollbar-none pb-2 border-b border-[#EEEEEE]">
          <button
            type="button"
            onClick={() => setActiveSlug("all")}
            className={`group flex flex-col items-center gap-2 pb-3 shrink-0 border-b-2 transition-colors ${
              activeSlug === "all"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#666666] hover:text-[#111111]"
            }`}
          >
            <div className="w-11 h-11 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] p-1.5 flex items-center justify-center">
              <img
                src={
                  visibleProducts[0]?.image_url ||
                  products[0]?.image_url ||
                  "/images/products/turmeric-powder.jpg"
                }
                alt={defaultTabLabel}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xs font-semibold whitespace-nowrap">
              {defaultTabLabel}
            </span>
          </button>

          {categories.map((cat) => {
            const catSampleImg =
              products.find((p) => p.category_slug === cat.slug)?.image_url ||
              cat.image_url ||
              "/images/products/garam-masala.jpg";
            const active = activeSlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveSlug(cat.slug)}
                className={`group flex flex-col items-center gap-2 pb-3 shrink-0 border-b-2 transition-colors ${
                  active
                    ? "border-[#111111] text-[#111111]"
                    : "border-transparent text-[#666666] hover:text-[#111111]"
                }`}
              >
                <div className="w-11 h-11 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] p-1.5 flex items-center justify-center">
                  <img
                    src={catSampleImg}
                    alt={cat.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-xs font-semibold whitespace-nowrap">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Product Grid */}
        {visibleProducts.length === 0 ? (
          <p className="py-12 text-center text-sm text-[#666666]">
            No spices in this category yet.
          </p>
        ) : (
          <div
            ref={gridRef}
            data-gsap-skip
            className="mt-7 sm:mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-8 sm:gap-x-6 sm:gap-y-12"
          >
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="minimal" />
            ))}
          </div>
        )}

        <div className="mt-9 sm:mt-10 text-center">
          <Link
            href={viewAllHref}
            className="inline-flex items-center justify-center rounded-full bg-[#111111] hover:bg-black px-8 py-2.5 text-xs font-bold text-white transition-colors active:scale-95"
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
