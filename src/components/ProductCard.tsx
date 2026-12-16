"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { useCart } from "./CartContext";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const defaultIdx = Math.max(0, product.variants.findIndex(v => v.is_default === 1));
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const variant = product.variants[selectedIdx] || product.variants[0];
  if (!variant) return null;
  const price = Number(variant.price_inr);
  const mrp = Number(variant.mrp_inr);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  return <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E8E1D4] bg-[#FFFEFA] transition duration-300 hover:-translate-y-1 hover:border-[#C9B37D] hover:shadow-[0_16px_36px_rgba(36,49,34,.12)]">
    <Link href={`/products/${product.slug}`} className="relative block aspect-[4/4.6] overflow-hidden bg-white p-3 sm:p-4">
      <img src={product.image_url} alt={product.name} className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"/>
      {product.badge && <span className="absolute left-3 top-3 rounded-full bg-[#17382A] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.14em] text-[#F4D99B]">{product.badge}</span>}
      {discountPct > 0 && <span className="absolute right-3 top-3 rounded-full bg-[#F6E8C8] px-2.5 py-1.5 text-[9px] font-bold text-[#694822]">{discountPct}% off</span>}
      <span className="absolute bottom-3 right-3 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-[#FFFEFA] text-[#17382A] opacity-0 shadow transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"><ShoppingBag className="h-4 w-4"/></span>
    </Link>
    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
      <div><div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[.15em] text-[#8A7658]"><span className="truncate">{product.origin || product.category_name || "Single origin"}</span><span className="inline-flex shrink-0 items-center gap-1 text-[#765B2D]"><Star className="h-3 w-3 fill-[#C99B49] text-[#C99B49]"/>{Number(product.rating_avg).toFixed(1)}</span></div>
        <Link href={`/products/${product.slug}`} className="mt-2 block"><h3 className="font-serif-display text-xl font-semibold leading-tight text-[#17382A] transition-colors group-hover:text-[#8A5C2E]">{product.name}</h3></Link>
        {product.subtitle && <p className="mt-1 text-xs text-[#817765] line-clamp-1">{product.subtitle}</p>}
      </div>
      <div className="space-y-3">{product.variants.length > 0 && <div className="flex flex-wrap gap-1.5">{product.variants.map((v, idx) => <button key={v.id} type="button" onClick={() => setSelectedIdx(idx)} className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors ${idx === selectedIdx ? "border-[#17382A] bg-[#17382A] text-white" : "border-[#E4DCCB] text-[#655D4E] hover:border-[#A77A3F]"}`}>{v.label}</button>)}</div>}
        <div className="flex items-end justify-between border-t border-[#EEE7DA] pt-3"><div><div className="flex items-baseline gap-2"><span className="font-semibold text-[#17382A]">₹{price.toFixed(0)}</span>{mrp > price && <span className="text-xs text-[#938B7B] line-through">₹{mrp.toFixed(0)}</span>}</div><div className="mt-0.5 text-[10px] text-[#817765]">{variant.stock > 0 ? "Ready to ship" : "Currently unavailable"}</div></div>
          <button type="button" disabled={variant.stock <= 0} onClick={() => addItem({ productId: product.id, variantId: variant.id, slug: product.slug, name: product.name, variantLabel: variant.label, sku: variant.sku, price, mrp, imageUrl: product.image_url })} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#17382A] px-3.5 text-[11px] font-bold text-white transition hover:bg-[#28543E] disabled:opacity-50"><ShoppingBag className="h-3.5 w-3.5"/>Add</button>
        </div>
      </div>
    </div>
  </article>;
}
