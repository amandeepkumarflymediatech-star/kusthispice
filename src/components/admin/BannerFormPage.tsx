"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Images, Upload, X } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
import type { Banner } from "@/lib/types";

interface BannerFormState {
  id: number;
  placement: "hero" | "promo";
  mode: "image_only" | "editorial";
  title: string;
  subtitle: string;
  badge: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

const emptyBanner: BannerFormState = {
  id: 0,
  placement: "hero",
  mode: "image_only",
  title: "",
  subtitle: "",
  badge: "__IMAGE_ONLY__",
  cta_label: "Shop Now",
  cta_href: "/collections/products",
  image_url: "/images/products/turmeric-powder.jpg",
  sort_order: 1,
  is_active: true,
};

export function BannerFormPage({
  bannerId,
  initialBulk = false,
  initialPlacement = "hero",
}: {
  bannerId?: number;
  initialBulk?: boolean;
  initialPlacement?: "hero" | "promo";
}) {
  const router = useRouter();
  const isNew = !bannerId;
  const [form, setForm] = useState<BannerFormState>({
    ...emptyBanner,
    placement: initialPlacement,
    mode: initialPlacement === "promo" ? "editorial" : "image_only",
    badge: initialPlacement === "promo" ? "LIMITED TIME OFFER · USE CODE KUSTHI10" : "__IMAGE_ONLY__",
  });
  const [existingCount, setExistingCount] = useState(0);
  const [bulkPlacement, setBulkPlacement] = useState<"hero" | "promo">(initialPlacement);
  const [bulkQueue, setBulkQueue] = useState<
    Array<{ image_url: string; cta_href: string; cta_label: string }>
  >([]);
  const [tab, setTab] = useState<"single" | "bulk">(
    isNew && initialBulk ? "bulk" : "single"
  );
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadBanners() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/marketing");
        const data = await res.json();
        const banners: Banner[] = data.banners || [];
        if (cancelled) return;
        setExistingCount(banners.length);

        if (isNew) {
          setForm((prev) => ({
            ...prev,
            placement: initialPlacement,
            mode: initialPlacement === "promo" ? "editorial" : "image_only",
            badge:
              initialPlacement === "promo"
                ? "LIMITED OFFER · CODE KUSTHI10"
                : "__IMAGE_ONLY__",
            sort_order: banners.length + 1,
          }));
        } else {
          const b = banners.find((item) => item.id === bannerId);
          if (!b) {
            setNotFound(true);
            return;
          }
          const isImg = b.badge === "__IMAGE_ONLY__" || !b.title?.trim();
          setForm({
            id: b.id,
            placement: b.placement === "promo" ? "promo" : "hero",
            mode: isImg ? "image_only" : "editorial",
            title: b.title || "",
            subtitle: b.subtitle || "",
            badge: b.badge && b.badge !== "__IMAGE_ONLY__" ? b.badge : "",
            cta_label: b.cta_label || "Shop Now",
            cta_href: b.cta_href || "/collections/products",
            image_url: b.image_url,
            sort_order: b.sort_order,
            is_active: Boolean(b.is_active),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadBanners();
    return () => {
      cancelled = true;
    };
  }, [isNew, bannerId, initialPlacement]);

  async function uploadSingleBannerImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.url) {
        setForm({ ...form, image_url: data.url });
        await swalToast("Banner image uploaded");
      } else {
        await swalError("Upload failed", data.error || "Could not upload image.");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function uploadBulkBannerImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const file of files) {
        fd.append("files", file);
      }
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      const urls: string[] = Array.isArray(data.urls)
        ? data.urls
        : data.url
        ? [data.url]
        : [];
      if (urls.length > 0) {
        setBulkQueue((prev) => [
          ...prev,
          ...urls.map((u) => ({
            image_url: u,
            cta_href: "/collections/products",
            cta_label: "Shop Now",
          })),
        ]);
        await swalToast(`${urls.length} banner image${urls.length > 1 ? "s" : ""} ready`);
      } else {
        await swalError("Upload failed", data.error || "Could not upload images.");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function saveBulkBanners(e: React.FormEvent) {
    e.preventDefault();
    if (bulkQueue.length === 0) return;
    setSaving(true);
    try {
      const items = bulkQueue.map((item, idx) => ({
        image_url: item.image_url,
        cta_href: item.cta_href || "/collections/products",
        cta_label: item.cta_label || "Shop Now",
        badge: "__IMAGE_ONLY__",
        title: "",
        placement: bulkPlacement,
        sort_order: existingCount + idx + 1,
        is_active: true,
      }));
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "banners_bulk", items }),
      });
      if (!res.ok) {
        await swalError("Save failed", "Could not save uploaded banners.");
        return;
      }
      await swalToast(`${items.length} banner slides added`);
      router.push("/admin/banners");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function saveBanner(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        badge:
          form.mode === "image_only"
            ? "__IMAGE_ONLY__"
            : form.badge === "__IMAGE_ONLY__"
            ? ""
            : form.badge,
        title: form.mode === "image_only" ? "" : form.title,
      };
      const res = await fetch("/api/admin/marketing", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "banner",
          id: bannerId || 0,
          data: payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save banner", data.error);
        return;
      }
      await swalToast(isNew ? "Banner created" : "Banner updated");
      router.push("/admin/banners");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/banners"
          backLabel="Back to Banners"
          title={isNew ? "Create Banner" : "Edit Banner"}
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading banner...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/banners"
          backLabel="Back to Banners"
          title="Banner Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Banner #{bannerId} could not be found.</p>
          <Link
            href="/admin/banners"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Banners
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/banners"
        backLabel="Back to Banners"
        title={isNew ? "Create Storefront Banner" : `Edit Banner #${bannerId}`}
        subtitle="Add top hero banners or mid-page discount & promo banners with direct click-through links."
        rightSlot={
          isNew && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTab("single")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                  tab === "single"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#666666] border-[#E5E5E5]"
                }`}
              >
                Single Banner
              </button>
              <button
                type="button"
                onClick={() => setTab("bulk")}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                  tab === "bulk"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#666666] border-[#E5E5E5]"
                }`}
              >
                Upload Multiple Banners
              </button>
            </div>
          )
        }
      />

      {isNew && tab === "bulk" ? (
        <form
          onSubmit={saveBulkBanners}
          className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEEEE] pb-4">
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Bulk Upload Clickable Banner Slides
              </h3>
              <p className="text-xs text-[#666666]">
                Choose placement, select multiple images, assign redirect URLs, and publish together.
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer hover:bg-[#0B0B0B]">
              <Images className="w-4 h-4 text-[#E3B967]" />
              {uploading ? "Uploading..." : "Select Banner Images"}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={uploadBulkBannerImages}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#666666]">Placement:</span>
            <button
              type="button"
              onClick={() => setBulkPlacement("hero")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                bulkPlacement === "hero"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#666666] border-[#E5E5E5]"
              }`}
            >
              Top Hero Slider
            </button>
            <button
              type="button"
              onClick={() => setBulkPlacement("promo")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${
                bulkPlacement === "promo"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#666666] border-[#E5E5E5]"
              }`}
            >
              Mid-Page Discount / Promo Section
            </button>
            <span className="text-[11px] text-[#666666] ml-auto">
              Recommended size:{" "}
              <strong className="text-[#111111]">
                {bulkPlacement === "promo"
                  ? "1284 × 370 px (or 2568 × 740 px retina) · Grid: 1280 × 720 px"
                  : "1920 × 624 px or 1920 × 700 px (full-width natural ratio, zero crop)"}
              </strong>
            </span>
          </div>

          {bulkQueue.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D5D5D5] bg-[#FAFAFA] p-10 text-center text-xs text-[#666666]">
              No images queued yet. Click &ldquo;Select Banner Images&rdquo; above to upload slides.
            </div>
          ) : (
            <div className="space-y-3">
              {bulkQueue.map((item, idx) => (
                <div
                  key={`${item.image_url}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]"
                >
                  <div className="sm:col-span-3 flex items-center gap-3">
                    <img
                      src={item.image_url}
                      alt={`Banner ${idx + 1}`}
                      className="w-24 h-12 rounded-lg object-cover border border-[#E5E5E5] bg-white shrink-0"
                    />
                    <span className="text-xs font-bold text-[#111111]">Slide #{idx + 1}</span>
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      required
                      placeholder="Redirect URL on click (e.g. /collections/products)"
                      value={item.cta_href}
                      onChange={(e) => {
                        const next = [...bulkQueue];
                        next[idx] = { ...item, cta_href: e.target.value };
                        setBulkQueue(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <input
                      placeholder="Label"
                      value={item.cta_label}
                      onChange={(e) => {
                        const next = [...bulkQueue];
                        next[idx] = { ...item, cta_label: e.target.value };
                        setBulkQueue(next);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setBulkQueue(bulkQueue.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded-lg text-[#C65328] hover:bg-white"
                      aria-label="Remove banner from queue"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || bulkQueue.length === 0}
              className="px-7 py-2.5 rounded-full btn-primary text-xs font-bold disabled:opacity-50"
            >
              {saving
                ? "Publishing..."
                : `Publish All ${bulkQueue.length} Banner Slides`}
            </button>
            <Link
              href="/admin/banners"
              className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
            >
              Cancel
            </Link>
          </div>
        </form>
      ) : (
        <form
          onSubmit={saveBanner}
          className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-5 shadow-xs"
        >
          {/* Placement Selector */}
          <div className="space-y-2 border-b border-[#EEEEEE] pb-4">
            <label className="block text-xs font-bold text-[#666666] uppercase tracking-wider">
              Where Should This Banner Appear? *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, placement: "hero" })}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  form.placement === "hero"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-[#FAFAFA] text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                }`}
              >
                <div className="text-xs font-bold">Top Hero Banner Slider</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    form.placement === "hero" ? "text-white/75" : "text-[#666666]"
                  }`}
                >
                  Full-width banner at the very top of the homepage.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, placement: "promo" })}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  form.placement === "promo"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-[#FAFAFA] text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                }`}
              >
                <div className="text-xs font-bold">Mid-Page Discount &amp; Promo Section</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    form.placement === "promo" ? "text-white/75" : "text-[#666666]"
                  }`}
                >
                  Container showcase banner (max-w-1380px) for discounts, festive offers &amp; collections.
                </div>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-b border-[#EEEEEE] pb-3">
            <button
              type="button"
              onClick={() => setForm({ ...form, mode: "image_only" })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                form.mode === "image_only"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#666666] border-[#E5E5E5]"
              }`}
            >
              Full-Bleed Image Banner (Clickable)
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, mode: "editorial" })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                form.mode === "editorial"
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#666666] border-[#E5E5E5]"
              }`}
            >
              Discount / Editorial Card + Image Banner
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5]">
            <div className="sm:col-span-4">
              <div className="aspect-[16/7] rounded-lg overflow-hidden bg-white border border-[#E5E5E5] flex items-center justify-center">
                <img
                  src={form.image_url || "/images/products/turmeric-powder.jpg"}
                  alt="Banner preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="sm:col-span-8 space-y-2.5">
              <label className="block text-xs font-bold text-[#111111]">
                Banner Image (Upload or Paste URL)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  required
                  placeholder="Image URL (e.g. /uploads/banner.jpg)"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E5E5] bg-white text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#111111] bg-white text-xs font-bold text-[#111111] cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={uploadSingleBannerImage}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="rounded-lg bg-white border border-[#E5E5E5] px-3 py-2 text-[11px] text-[#555555] space-y-0.5">
                <div>
                  <strong className="text-[#111111]">Recommended Size:</strong>{" "}
                  {form.placement === "hero" && form.mode === "image_only"
                    ? "1920 × 624 px or 1920 × 700 px (Full-width Hero, scales proportionally with zero crop)"
                    : form.placement === "hero" && form.mode === "editorial"
                    ? "820 × 700 px or 800 × 800 px (4:3.4 right showcase image)"
                    : form.mode === "image_only"
                    ? "1284 × 370 px or 2568 × 740 px retina in Slider mode (scales proportionally with zero crop)"
                    : "600 × 480 px in Slider mode (600 × 600 px square in Grid mode)"}
                </div>
                <div className="text-[#777777]">
                  Upload PNG, JPG, or WebP under 5 MB. Full-bleed banners display their full width and height without edge cropping.
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#111111]">
              Redirect URL When Banner Is Clicked *
            </label>
            <input
              required
              placeholder="/collections/products or /products/turmeric-powder"
              value={form.cta_href}
              onChange={(e) => setForm({ ...form, cta_href: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                ["All Spices", "/collections/products"],
                ["Pure Ground", "/collections/pure-ground-spices"],
                ["Spice Blends", "/collections/traditional-indian-spice-blends"],
                ["Crushed & Coarse", "/collections/crushed-coarse-ground-spices"],
                ["Turmeric Offer", "/products/turmeric-powder"],
                ["Garam Masala", "/products/garam-masala"],
                ["Recipes Blog", "/blog"],
              ].map(([label, href]) => (
                <button
                  key={href}
                  type="button"
                  onClick={() => setForm({ ...form, cta_href: href })}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    form.cta_href === href
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-[#666666] border-[#E5E5E5] hover:border-[#111111]"
                  }`}
                >
                  {label} ({href})
                </button>
              ))}
            </div>
          </div>

          {form.mode === "editorial" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Discount / Offer Badge (e.g. FLAT 20% OFF · CODE KUSTHI10)
                </label>
                <input
                  placeholder="FLAT 20% OFF · CODE KUSTHI10"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Headline *
                </label>
                <input
                  required
                  placeholder="e.g. Festive Spice Pantry Combo Offer"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Offer Description / Subtitle
                </label>
                <input
                  placeholder="Save big on cold-ground pure Indian blends above ₹499."
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Button CTA Label
                </label>
                <input
                  placeholder="Claim Offer / Shop Now"
                  value={form.cta_label}
                  onChange={(e) => setForm({ ...form, cta_label: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-[11px] font-bold text-[#666666] mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-[#111111] pt-5">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Active Slide
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
            >
              {saving ? "Saving..." : isNew ? "Create Banner" : "Update Banner"}
            </button>
            <Link
              href="/admin/banners"
              className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
            >
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
