"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Flame,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { useCart } from "./CartContext";
import type { Product, ProductReview } from "@/lib/types";

export function ProductDetailClient({
  product,
  initialReviews,
}: {
  product: Product;
  initialReviews: ProductReview[];
}) {
  const router = useRouter();
  const { addItem } = useCart();

  const defaultIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.is_default === 1)
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [quantity, setQuantity] = useState(1);

  let gallery: string[] = [product.image_url];
  try {
    const parsed =
      typeof product.gallery_json === "string"
        ? JSON.parse(product.gallery_json)
        : product.gallery_json;
    if (Array.isArray(parsed) && parsed.length > 0) gallery = parsed;
  } catch {
    // fallback to main image
  }
  const [activeImage, setActiveImage] = useState(gallery[0] || product.image_url);

  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews);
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
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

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
      router.push("/checkout");
    }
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
        setRevMsg(data.message);
      }
    } finally {
      setSubmittingRev(false);
    }
  }

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/4.5] sm:aspect-square rounded-2xl overflow-hidden bg-white border border-[#E8E1D4] p-5 sm:p-8 shadow-xs">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-contain"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-lg overflow-hidden bg-white p-1.5 border-2 transition-all shrink-0 ${
                    activeImage === img ? "border-[#17382A]" : "border-[#E8E1D4] opacity-75"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              {product.origin && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111]">
                  <MapPin className="w-3.5 h-3.5 text-[#666666]" />
                  {product.origin}
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111] capitalize">
                <Flame className="w-3.5 h-3.5 text-[#C65328]" />
                {product.heat_level.replace("_", " ")} Heat
              </span>
              <span className="inline-flex items-center gap-1 text-[#111111] font-semibold">
                <Star className="w-4 h-4 fill-[#111111] text-[#111111]" />
                {Number(product.rating_avg).toFixed(1)} ({product.review_count} reviews)
              </span>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#111111] mt-3">
              {product.name}
            </h1>
            {product.subtitle && (
              <p className="text-base text-[#666666] font-medium mt-1">
                {product.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-baseline gap-3 pb-5 border-b border-[#E5E5E5]">
            <span className="text-3xl font-bold text-[#111111]">₹{price.toFixed(0)}</span>
            {mrp > price && (
              <>
                <span className="text-lg line-through text-[#888888]">
                  ₹{mrp.toFixed(0)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#111111] text-white text-xs font-semibold">
                  Save {discountPct}%
                </span>
              </>
            )}
            <span className="text-xs text-[#666666] ml-auto">SKU: {variant?.sku}</span>
          </div>

          <p className="text-[#444444] leading-relaxed">
            {product.description || product.short_description}
          </p>

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
              Select Pack Size
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    idx === selectedIdx
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                  }`}
                >
                  {v.label} · ₹{Number(v.price_inr).toFixed(0)}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="inline-flex items-center justify-between sm:justify-center border border-[#E5E5E5] bg-white rounded-lg px-3 py-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-1.5 hover:text-black"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-5 font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="p-1.5 hover:text-black"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!variant || variant.stock <= 0}
              onClick={() => handleAdd(false)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-[#111111] hover:bg-black text-white font-semibold text-sm disabled:opacity-50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {variant && variant.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>

            <button
              type="button"
              disabled={!variant || variant.stock <= 0}
              onClick={() => handleAdd(true)}
              className="py-3.5 px-6 rounded-lg border border-[#111111] text-[#111111] hover:bg-[#F7F7F7] font-semibold text-sm disabled:opacity-50 transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Purity Accordions */}
          <div className="bg-white rounded-xl border border-[#E5E5E5] divide-y divide-[#E5E5E5]">
            {product.ingredients && (
              <details open className="p-4 group">
                <summary className="font-semibold text-sm text-[#111111] cursor-pointer flex items-center justify-between">
                  <span>Ingredients &amp; Purity</span>
                  <ShieldCheck className="w-4 h-4 text-[#666666]" />
                </summary>
                <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                  {product.ingredients}
                </p>
              </details>
            )}
            {product.culinary_uses && (
              <details className="p-4">
                <summary className="font-semibold text-sm text-[#111111] cursor-pointer">
                  Chef Culinary Uses
                </summary>
                <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                  {product.culinary_uses}
                </p>
              </details>
            )}
            {product.storage_info && (
              <details className="p-4">
                <summary className="font-semibold text-sm text-[#111111] cursor-pointer">
                  Storage &amp; Shelf Life
                </summary>
                <p className="text-sm text-[#555555] mt-2 leading-relaxed">
                  {product.storage_info}
                </p>
              </details>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="border-t border-[#E5E5E5] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 bg-[#FAFAFA] rounded-xl border border-[#E5E5E5] p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Write a Customer Review
          </h2>
          <form onSubmit={handleReviewSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-white text-sm outline-none focus:border-[#111111]"
              />
              <input
                type="text"
                placeholder="City (e.g. Pune)"
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-white text-sm outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-[#111111]">Rating:</span>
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
                        ? "fill-[#111111] text-[#111111]"
                        : "text-[#CCCCCC]"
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
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-white text-sm outline-none focus:border-[#111111]"
            />
            <textarea
              required
              rows={3}
              placeholder="How did you use this spice in your kitchen?"
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-white text-sm outline-none focus:border-[#111111]"
            />
            <button
              type="submit"
              disabled={submittingRev}
              className="w-full py-2.5 rounded-lg bg-[#111111] hover:bg-black text-white text-sm font-semibold"
            >
              {submittingRev ? "Posting..." : "Submit Review"}
            </button>
            {revMsg && (
              <p className="text-xs text-[#1A7F4B] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {revMsg}
              </p>
            )}
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Verified Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#666666]">
              Be the first to share your kitchen notes on {product.name}.
            </p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-[#111111] text-[#111111]"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#666666]">
                    {r.reviewer_name}
                    {r.reviewer_city ? ` · ${r.reviewer_city}` : ""}
                  </span>
                </div>
                {r.title && (
                  <h4 className="font-semibold text-sm text-[#111111]">{r.title}</h4>
                )}
                <p className="text-sm text-[#444444] leading-relaxed">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
