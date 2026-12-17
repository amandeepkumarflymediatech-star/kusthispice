"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Leaf,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "./CartContext";
import type { Product, ProductReview } from "@/lib/types";

const HEAT_LEVEL_MAP: Record<
  Product["heat_level"],
  { label: string; bars: number; color: string }
> = {
  none: { label: "Zero Heat · Sweet & Warm", bars: 0, color: "bg-[#17382A]" },
  mild: { label: "Mild Warmth", bars: 1, color: "bg-[#C99B49]" },
  medium: { label: "Medium Heat", bars: 2, color: "bg-[#D97706]" },
  hot: { label: "Fiery Hot", bars: 3, color: "bg-[#C65328]" },
  extra_hot: { label: "Ultra Hot", bars: 4, color: "bg-[#A82412]" },
};

export function ProductDetailClient({
  product,
  initialReviews,
}: {
  product: Product;
  initialReviews: ProductReview[];
}) {
  const router = useRouter();
  const { addItem, closeCart } = useCart();

  const defaultIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.is_default === 1)
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const gallery = useMemo(() => {
    const imgs: string[] = [];
    if (product.image_url) imgs.push(product.image_url);
    try {
      const parsed =
        typeof product.gallery_json === "string"
          ? JSON.parse(product.gallery_json)
          : product.gallery_json;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item.trim() && !imgs.includes(item)) {
            imgs.push(item);
          }
        }
      }
    } catch {
      // ignore malformed gallery JSON
    }
    return imgs.length > 0 ? imgs : ["/images/spice-jar-studio.svg"];
  }, [product.image_url, product.gallery_json]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const activeImage = gallery[activeImageIdx] || gallery[0];

  const [openAccordion, setOpenAccordion] = useState<string>("ingredients");

  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revMsg, setRevMsg] = useState<string | null>(null);
  const [submittingRev, setSubmittingRev] = useState(false);

  const variant = product.variants[selectedIdx] || product.variants[0];
  const price = Number(variant?.price_inr || 0);
  const mrp = Number(variant?.mrp_inr || 0);
  const savings = Math.max(0, mrp - price);
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const heatMeta = HEAT_LEVEL_MAP[product.heat_level] || HEAT_LEVEL_MAP.mild;

  const ratingStats = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const r of reviews) {
      const idx = Math.min(5, Math.max(1, Math.round(r.rating))) - 1;
      counts[idx] += 1;
    }
    const avg =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length
        : Number(product.rating_avg || 5);
    return { counts, avg, total: Math.max(reviews.length, product.review_count || 0) };
  }, [reviews, product.rating_avg, product.review_count]);

  function handleAdd(buyNow = false) {
    if (!variant) return;
    addItem(
      {
        productId: product.id,
        variantId: variant.id,
        slug: product.slug,
        name: product.name,
        variantLabel: variant.label,
        sku: variant.sku,
        price,
        mrp,
        imageUrl: product.image_url,
      },
      quantity
    );
    if (buyNow) {
      closeCart();
      router.push("/checkout");
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingRev(true);
    setRevMsg(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          reviewerName: revName,
          reviewerCity: revCity,
          rating: revRating,
          title: revTitle,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevMsg(data.error || "Could not post review");
      } else {
        setReviews((prev) => [
          {
            id: Date.now(),
            product_id: product.id,
            reviewer_name: revName,
            reviewer_city: revCity || null,
            rating: revRating,
            title: revTitle || null,
            comment: revComment,
            is_verified: 1,
            is_approved: 1,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setRevName("");
        setRevCity("");
        setRevTitle("");
        setRevComment("");
        setRevMsg(data.message || "Thank you! Your review has been published.");
        setShowReviewForm(false);
      }
    } finally {
      setSubmittingRev(false);
    }
  }

  const accordions = [
    product.ingredients
      ? {
          id: "ingredients",
          title: "Ingredients & Lab Purity",
          icon: ShieldCheck,
          body: product.ingredients,
        }
      : null,
    product.culinary_uses
      ? {
          id: "culinary",
          title: "Chef Culinary & Kitchen Uses",
          icon: Sparkles,
          body: product.culinary_uses,
        }
      : null,
    product.storage_info
      ? {
          id: "storage",
          title: "Storage & Freshness Shelf Life",
          icon: Leaf,
          body: product.storage_info,
        }
      : null,
    {
      id: "shipping",
      title: "Shipping, Packing & Quality Guarantee",
      icon: Truck,
      body: "Packed fresh in UV-protected airtight jars in small batches. Free pan-India shipping on orders above ₹499, dispatched within 24–48 business hours.",
    },
  ].filter(Boolean) as Array<{
    id: string;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    body: string;
  }>;

  return (
    <div className="space-y-16">
      {/* Main Product Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Sticky Visual Showcase */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="group relative aspect-[4/4.5] sm:aspect-square rounded-2xl bg-white border border-[#E8E1D4] p-6 sm:p-10 flex items-center justify-center overflow-hidden shadow-xs">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            />

            {/* Top Badges */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              {product.badge ? (
                <span className="rounded-full bg-[#17382A] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F4D99B] shadow-xs">
                  {product.badge}
                </span>
              ) : (
                <span />
              )}
              {discountPct > 0 && (
                <span className="rounded-full bg-[#F6E8C8] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#694822]">
                  {discountPct}% OFF
                </span>
              )}
            </div>

            {/* Prev / Next Gallery Arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#E8E1D4] text-[#17382A] grid place-items-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:border-[#17382A]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#E8E1D4] text-[#17382A] grid place-items-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:border-[#17382A]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white p-1.5 border-2 transition-all shrink-0 ${
                    idx === activeImageIdx
                      ? "border-[#17382A] shadow-xs"
                      : "border-[#E8E1D4] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Purity & Quality Strip */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {[
              { icon: ShieldCheck, label: "ISO 22000 & FSSAI", sub: "Lab Tested Purity" },
              { icon: Leaf, label: "Zero Fillers", sub: "No Added Colour" },
              { icon: Award, label: "Cold-Ground", sub: "Natural Oils Intact" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-white border border-[#E8E1D4] px-3 py-3 text-center"
              >
                <item.icon className="w-4 h-4 text-[#17382A] mx-auto mb-1" />
                <div className="text-[11px] font-bold text-[#17382A] leading-tight">
                  {item.label}
                </div>
                <div className="text-[10px] text-[#766D5D] mt-0.5">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Editorial Purchase Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* Eyebrow & Rating Link */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A5C2E]">
                <MapPin className="w-3.5 h-3.5" />
                {product.origin || product.category_name || "Single-Origin Harvest"}
              </span>

              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E8E1D4] px-3 py-1 text-xs font-semibold text-[#17382A] hover:border-[#17382A] transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-[#C99B49] text-[#C99B49]" />
                <span>{ratingStats.avg.toFixed(1)}</span>
                <span className="text-[#766D5D]">({ratingStats.total} reviews)</span>
              </a>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#17382A] leading-[1.1]">
              {product.name}
            </h1>

            {product.subtitle && (
              <p className="text-sm sm:text-base text-[#5E5649] leading-relaxed">
                {product.subtitle}
              </p>
            )}
          </div>

          {/* Pricing Box */}
          <div className="rounded-2xl bg-white border border-[#E8E1D4] p-5 space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-[#17382A]">
                ₹{price.toFixed(0)}
              </span>
              {mrp > price && (
                <>
                  <span className="text-lg line-through text-[#938B7B]">
                    ₹{mrp.toFixed(0)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6E8C8] text-[#694822] text-xs font-bold">
                    Save ₹{savings.toFixed(0)} ({discountPct}%)
                  </span>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#766D5D]">Inclusive of all taxes</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#17382A]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    variant && variant.stock > 0 ? "bg-[#1A7F4B]" : "bg-[#C65328]"
                  }`}
                />
                {variant && variant.stock > 0
                  ? `In Stock (${variant.stock} jars ready)`
                  : "Currently Out of Stock"}
                {variant?.sku ? (
                  <span className="text-[#938B7B] font-normal">· SKU {variant.sku}</span>
                ) : null}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm sm:text-[15px] text-[#4A4338] leading-relaxed">
            {product.description || product.short_description}
          </p>

          {/* Pack Variant Cards */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#766D5D]">
                  Select Net Weight Pack
                </span>
                <span className="text-xs font-semibold text-[#17382A]">
                  Selected: {variant?.label}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {product.variants.map((v, idx) => {
                  const vPrice = Number(v.price_inr);
                  const vMrp = Number(v.mrp_inr);
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? "border-[#17382A] bg-[#17382A] text-white shadow-sm"
                          : "border-[#E8E1D4] bg-white text-[#17382A] hover:border-[#17382A]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold">{v.label}</span>
                        {active && <Check className="w-3.5 h-3.5 text-[#E3B967]" />}
                      </div>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="text-sm font-bold">₹{vPrice.toFixed(0)}</span>
                        {vMrp > vPrice && (
                          <span
                            className={`text-[11px] line-through ${
                              active ? "text-white/60" : "text-[#938B7B]"
                            }`}
                          >
                            ₹{vMrp.toFixed(0)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="inline-flex items-center justify-between sm:justify-center border border-[#E8E1D4] bg-white rounded-full px-3 py-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1.5 text-[#17382A] hover:text-black"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 font-bold text-sm text-[#17382A]">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-1.5 text-[#17382A] hover:text-black"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!variant || variant.stock <= 0}
                onClick={() => handleAdd(false)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#17382A] hover:bg-[#28543E] text-white font-bold text-sm disabled:opacity-50 transition-colors shadow-xs"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 text-[#E3B967]" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#E3B967]" />
                    {variant && variant.stock > 0
                      ? `Add to Cart · ₹${(price * quantity).toFixed(0)}`
                      : "Out of Stock"}
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!variant || variant.stock <= 0}
                onClick={() => handleAdd(true)}
                className="py-3.5 px-6 rounded-full border border-[#17382A] bg-white text-[#17382A] hover:bg-[#F5F0E5] font-bold text-sm disabled:opacity-50 transition-colors"
              >
                Buy Now
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl bg-[#F5F0E5]/80 border border-[#E8E1D4] px-4 py-2.5 text-xs text-[#4A4338]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Truck className="w-3.5 h-3.5 text-[#17382A]" />
                Free shipping above ₹499
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <PackageCheck className="w-3.5 h-3.5 text-[#17382A]" />
                Use code <strong className="text-[#17382A]">KUSTHI10</strong> for 10% off
              </span>
            </div>
          </div>

          {/* Spice Profile Specs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white border border-[#E8E1D4] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A7658]">
                Heat &amp; Aroma Profile
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#C65328] shrink-0" />
                <span className="text-xs font-bold text-[#17382A]">{heatMeta.label}</span>
              </div>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className={`h-1.5 flex-1 rounded-full ${
                      lvl <= heatMeta.bars ? heatMeta.color : "bg-[#EEE7DA]"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white border border-[#E8E1D4] p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A7658]">
                Harvest Collection
              </div>
              <div className="mt-1.5 text-xs font-bold text-[#17382A]">
                {product.category_name || "Artisanal Spices"}
              </div>
              <div className="mt-1 text-[11px] text-[#766D5D]">
                Origin: {product.origin || "Selected Indian Farms"}
              </div>
            </div>
          </div>

          {/* Interactive Accordions */}
          <div className="bg-white rounded-2xl border border-[#E8E1D4] divide-y divide-[#EEE7DA] overflow-hidden">
            {accordions.map((item) => {
              const isOpen = openAccordion === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? "" : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#FCFAF5] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#17382A]">
                      <item.icon className="w-4 h-4 text-[#8A5C2E]" />
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#766D5D] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#17382A]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#4A4338] leading-relaxed">
                      {item.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section
        id="reviews"
        className="border-t border-[#E8E1D4] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
      >
        {/* Left: Rating Summary & Review Form Toggle */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E1D4] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8A7658]">
                Customer Feedback
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#17382A] mt-0.5">
                Kitchen Reviews
              </h2>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-[#17382A]">
                {ratingStats.avg.toFixed(1)}
              </div>
              <div className="flex items-center justify-end gap-0.5 mt-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.round(ratingStats.avg)
                        ? "fill-[#C99B49] text-[#C99B49]"
                        : "text-[#DDD4C2]"
                    }`}
                  />
                ))}
              </div>
              <div className="text-[11px] text-[#766D5D] mt-0.5">
                {ratingStats.total} verified rating{ratingStats.total === 1 ? "" : "s"}
              </div>
            </div>
          </div>

          {/* Star Breakdown */}
          <div className="space-y-1.5 pt-2 border-t border-[#EEE7DA]">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = ratingStats.counts[star - 1];
              const pct =
                reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-8 font-semibold text-[#17382A]">{star} ★</span>
                  <div className="flex-1 h-2 rounded-full bg-[#F5F0E5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C99B49]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[#766D5D]">{count}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowReviewForm((v) => !v)}
            className="w-full py-2.5 px-4 rounded-full border border-[#17382A] text-xs font-bold text-[#17382A] hover:bg-[#17382A] hover:text-white transition-colors"
          >
            {showReviewForm ? "Hide Review Form" : "Write a Customer Review"}
          </button>

          {revMsg && (
            <p className="text-xs text-[#17382A] bg-[#E7F5EE] px-3 py-2 rounded-xl flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1A7F4B]" />
              {revMsg}
            </p>
          )}

          {showReviewForm && (
            <form onSubmit={handleReviewSubmit} className="space-y-3 pt-2 border-t border-[#EEE7DA]">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E8E1D4] bg-[#FCFAF5] text-sm outline-none focus:border-[#17382A]"
                />
                <input
                  type="text"
                  placeholder="City (e.g. Chennai)"
                  value={revCity}
                  onChange={(e) => setRevCity(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E8E1D4] bg-[#FCFAF5] text-sm outline-none focus:border-[#17382A]"
                />
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-xs font-bold text-[#17382A]">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className="p-0.5"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= revRating
                          ? "fill-[#C99B49] text-[#C99B49]"
                          : "text-[#DDD4C2]"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Review Headline"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E1D4] bg-[#FCFAF5] text-sm outline-none focus:border-[#17382A]"
              />
              <textarea
                required
                rows={3}
                placeholder="How did you use this spice in your kitchen? *"
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E1D4] bg-[#FCFAF5] text-sm outline-none focus:border-[#17382A]"
              />
              <button
                type="submit"
                disabled={submittingRev}
                className="w-full py-2.5 rounded-full bg-[#17382A] hover:bg-[#28543E] text-white text-xs font-bold disabled:opacity-60 transition-colors"
              >
                {submittingRev ? "Posting..." : "Submit Review"}
              </button>
            </form>
          )}
        </div>

        {/* Right: Review List */}
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E8E1D4] p-8 text-center">
              <p className="text-sm text-[#766D5D]">
                Be the first to share your kitchen notes on {product.name}.
              </p>
            </div>
          ) : (
            reviews.map((r) => {
              const initials = r.reviewer_name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <article
                  key={r.id}
                  className="bg-white rounded-2xl border border-[#E8E1D4] p-5 sm:p-6 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#F5F0E5] border border-[#E8E1D4] text-[#17382A] font-bold text-xs grid place-items-center shrink-0">
                        {initials || "KS"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#17382A]">
                            {r.reviewer_name}
                          </span>
                          {r.is_verified ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F5EE] px-2 py-0.5 text-[10px] font-semibold text-[#17382A]">
                              <CheckCircle2 className="w-3 h-3 text-[#1A7F4B]" />
                              Verified
                            </span>
                          ) : null}
                        </div>
                        {r.reviewer_city && (
                          <div className="text-[11px] text-[#766D5D]">{r.reviewer_city}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < r.rating
                              ? "fill-[#C99B49] text-[#C99B49]"
                              : "text-[#DDD4C2]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {r.title && (
                    <h4 className="font-semibold text-sm text-[#17382A]">{r.title}</h4>
                  )}
                  <p className="text-sm text-[#4A4338] leading-relaxed">{r.comment}</p>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
