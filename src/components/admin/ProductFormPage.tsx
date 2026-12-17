"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Star, Upload, X } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
import type { Category, Product } from "@/lib/types";

interface VariantForm {
  label: string;
  sku: string;
  price_inr: number;
  mrp_inr: number;
  stock: number;
  is_default: boolean;
}

interface ProductFormState {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  subtitle: string;
  short_description: string;
  description: string;
  origin: string;
  heat_level: Product["heat_level"];
  ingredients: string;
  culinary_uses: string;
  storage_info: string;
  badge: string;
  image_url: string;
  gallery_json: string[];
  is_featured: boolean;
  is_bestseller: boolean;
  is_combo: boolean;
  is_active: boolean;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
  variants: VariantForm[];
}

const emptyProduct: ProductFormState = {
  id: 0,
  category_id: 1,
  name: "",
  slug: "",
  subtitle: "",
  short_description: "",
  description: "",
  origin: "",
  heat_level: "mild",
  ingredients: "",
  culinary_uses: "",
  storage_info: "",
  badge: "",
  image_url: "/images/products/turmeric-powder.jpg",
  gallery_json: ["/images/products/turmeric-powder.jpg"],
  is_featured: true,
  is_bestseller: false,
  is_combo: false,
  is_active: true,
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
  variants: [
    { label: "100g Jar", sku: "", price_inr: 249, mrp_inr: 299, stock: 50, is_default: true },
  ],
};

export function ProductFormPage({ productId }: { productId?: number }) {
  const router = useRouter();
  const isNew = !productId;
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductFormState>(emptyProduct);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [extraUrl, setExtraUrl] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoading(true);
      try {
        const [cRes, pRes] = await Promise.all([
          fetch("/api/admin/categories"),
          isNew ? Promise.resolve(null) : fetch("/api/admin/products"),
        ]);
        const cData = await cRes.json();
        const loadedCats: Category[] = cData.categories || [];
        if (cancelled) return;
        setCategories(loadedCats);

        if (isNew) {
          setForm({
            ...emptyProduct,
            category_id: loadedCats[0]?.id || 1,
          });
        } else if (pRes) {
          const pData = await pRes.json();
          const list: Product[] = pData.products || [];
          const p = list.find((item) => item.id === productId);
          if (!p) {
            setNotFound(true);
            return;
          }
          let parsedGallery: string[] = [p.image_url];
          try {
            const raw =
              typeof p.gallery_json === "string"
                ? JSON.parse(p.gallery_json)
                : p.gallery_json;
            if (Array.isArray(raw) && raw.length > 0) {
              parsedGallery = Array.from(new Set([p.image_url, ...raw].filter(Boolean)));
            }
          } catch {
            // fallback to primary image
          }
          setForm({
            id: p.id,
            category_id: p.category_id,
            name: p.name,
            slug: p.slug,
            subtitle: p.subtitle || "",
            short_description: p.short_description || "",
            description: p.description || "",
            origin: p.origin || "",
            heat_level: p.heat_level,
            ingredients: p.ingredients || "",
            culinary_uses: p.culinary_uses || "",
            storage_info: p.storage_info || "",
            badge: p.badge || "",
            image_url: p.image_url,
            gallery_json: parsedGallery,
            is_featured: Boolean(p.is_featured),
            is_bestseller: Boolean(p.is_bestseller),
            is_combo: Boolean(p.is_combo),
            is_active: Boolean(p.is_active),
            meta_title: p.meta_title || "",
            meta_description: p.meta_description || "",
            meta_keywords: p.meta_keywords || "",
            variants: p.variants.map((v) => ({
              label: v.label,
              sku: v.sku,
              price_inr: Number(v.price_inr),
              mrp_inr: Number(v.mrp_inr),
              stock: v.stock,
              is_default: Boolean(v.is_default),
            })),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [isNew, productId]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload images.");
        return;
      }
      const uploadedUrls: string[] = Array.isArray(data.urls)
        ? data.urls
        : data.url
        ? [data.url]
        : [];
      if (uploadedUrls.length > 0) {
        const merged = Array.from(new Set([...(form.gallery_json || []), ...uploadedUrls]));
        const primary =
          form.image_url && !form.image_url.includes("spice-jar-studio.svg")
            ? form.image_url
            : merged[0];
        setForm({
          ...form,
          image_url: primary,
          gallery_json: merged.includes(primary) ? merged : [primary, ...merged],
        });
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addGalleryUrl() {
    const trimmed = extraUrl.trim();
    if (!trimmed) return;
    const merged = Array.from(new Set([...(form.gallery_json || []), trimmed]));
    setForm({
      ...form,
      image_url: form.image_url || trimmed,
      gallery_json: merged,
    });
    setExtraUrl("");
  }

  function setPrimaryImage(url: string) {
    const rest = form.gallery_json.filter((u) => u !== url);
    setForm({
      ...form,
      image_url: url,
      gallery_json: [url, ...rest],
    });
  }

  function moveGalleryImage(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= form.gallery_json.length) return;
    const next = [...form.gallery_json];
    [next[idx], next[target]] = [next[target], next[idx]];
    setForm({
      ...form,
      image_url: next[0] || form.image_url,
      gallery_json: next,
    });
  }

  function removeGalleryImage(url: string) {
    const next = form.gallery_json.filter((u) => u !== url);
    const nextPrimary = form.image_url === url ? next[0] || "" : form.image_url;
    setForm({
      ...form,
      image_url: nextPrimary,
      gallery_json: next,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = isNew ? "/api/admin/products" : `/api/admin/products/${productId}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save product", data.error || "Please check product details.");
        return;
      }
      await swalToast(isNew ? "Product created" : "Product updated");
      router.push("/admin/products");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/products"
          backLabel="Back to Products"
          title={isNew ? "Create New Spice Product" : "Edit Product"}
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading product details...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/products"
          backLabel="Back to Products"
          title="Product Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">
            The requested spice product (#{productId}) could not be found.
          </p>
          <Link
            href="/admin/products"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/products"
        backLabel="Back to Products"
        title={isNew ? "Create New Spice Product" : `Edit: ${form.name}`}
        subtitle="Manage spice metadata, multi-image gallery, pack variants, and SEO tags."
      />

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-5 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Product Name *
            </label>
            <input
              required
              placeholder="Product Name *"
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm({
                  ...form,
                  name,
                  slug: isNew
                    ? name
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, "")
                    : form.slug,
                });
              }}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              URL Slug *
            </label>
            <input
              required
              placeholder="URL Slug *"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Category *
            </label>
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="Origin (e.g. Lakadong, Meghalaya)"
            value={form.origin}
            onChange={(e) => setForm({ ...form, origin: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <select
            value={form.heat_level}
            onChange={(e) =>
              setForm({
                ...form,
                heat_level: e.target.value as Product["heat_level"],
              })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
          >
            <option value="none">Zero Heat</option>
            <option value="mild">Mild</option>
            <option value="medium">Medium</option>
            <option value="hot">Hot</option>
            <option value="extra_hot">Extra Hot</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            placeholder="Badge (e.g. Bestseller, 100% Pure)"
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            required
            placeholder="Primary Cover Image URL *"
            value={form.image_url}
            onChange={(e) => {
              const url = e.target.value;
              const rest = form.gallery_json.filter((u) => u !== form.image_url);
              setForm({
                ...form,
                image_url: url,
                gallery_json: url ? [url, ...rest] : rest,
              });
            }}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        {/* Multi-Image Product Gallery Manager */}
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                Product Images Gallery ({form.gallery_json.length})
              </div>
              <div className="text-[11px] text-[#666666]">
                Select multiple photos at once. The primary image appears on product cards; all images appear in the product gallery.
              </div>
            </div>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer hover:bg-[#0B0B0B]">
              <Upload className="w-3.5 h-3.5 text-[#E3B967]" />
              {uploading ? "Uploading..." : "Upload Multiple Images"}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Or paste additional image URL (e.g. /images/products/...)"
              value={extraUrl}
              onChange={(e) => setExtraUrl(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs"
            />
            <button
              type="button"
              onClick={addGalleryUrl}
              className="px-4 py-2 rounded-xl border border-[#111111] text-xs font-bold text-[#111111] hover:bg-white"
            >
              Add URL
            </button>
          </div>

          {form.gallery_json.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-1">
              {form.gallery_json.map((imgUrl, idx) => {
                const isPrimary = imgUrl === form.image_url;
                return (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className={`rounded-xl border bg-white p-2 flex flex-col gap-2 ${
                      isPrimary ? "border-[#111111] ring-1 ring-[#111111]" : "border-[#E5E5E5]"
                    }`}
                  >
                    <div className="relative aspect-square rounded-lg bg-white overflow-hidden">
                      <img src={imgUrl} alt="" className="w-full h-full object-contain p-1" />
                      {isPrimary && (
                        <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#111111] text-[#E3B967] text-[9px] font-bold uppercase">
                          Primary
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(imgUrl)}
                        title="Remove image"
                        className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-[#C65328] hover:bg-[#FCECE7] border border-[#E5E5E5]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveGalleryImage(idx, -1)}
                        className="p-1 rounded border border-[#E5E5E5] disabled:opacity-30"
                        title="Move left"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(imgUrl)}
                        className={`flex-1 inline-flex items-center justify-center gap-1 py-1 rounded text-[10px] font-bold ${
                          isPrimary
                            ? "bg-[#E7F5EE] text-[#111111]"
                            : "bg-[#FAFAFA] text-[#666666] hover:text-[#111111]"
                        }`}
                      >
                        <Star className="w-2.5 h-2.5" />
                        {isPrimary ? "Cover" : "Set Cover"}
                      </button>
                      <button
                        type="button"
                        disabled={idx === form.gallery_json.length - 1}
                        onClick={() => moveGalleryImage(idx, 1)}
                        className="p-1 rounded border border-[#E5E5E5] disabled:opacity-30"
                        title="Move right"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <textarea
          rows={2}
          placeholder="Short description"
          value={form.short_description}
          onChange={(e) => setForm({ ...form, short_description: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
        />
        <textarea
          rows={4}
          placeholder="Full description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            placeholder="Ingredients"
            value={form.ingredients}
            onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="Culinary Uses"
            value={form.culinary_uses}
            onChange={(e) => setForm({ ...form, culinary_uses: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="Storage Info"
            value={form.storage_info}
            onChange={(e) => setForm({ ...form, storage_info: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        {/* Variants */}
        <div className="space-y-2 pt-2 border-t border-[#EEEEEE]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-[#666666]">
              Pack Sizes &amp; Pricing (INR)
            </span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  variants: [
                    ...form.variants,
                    {
                      label: "250g Pack",
                      sku: `KS-${Date.now().toString().slice(-4)}`,
                      price_inr: 399,
                      mrp_inr: 499,
                      stock: 40,
                      is_default: false,
                    },
                  ],
                })
              }
              className="text-xs font-bold text-[#111111] hover:underline"
            >
              + Add Variant
            </button>
          </div>
          {form.variants.map((v, idx) => (
            <div
              key={idx}
              className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end bg-[#FAFAFA] p-2.5 rounded-xl border border-[#EEEEEE]"
            >
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#666666] mb-1">
                  Label
                </label>
                <input
                  placeholder="100g Jar"
                  value={v.label}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, label: e.target.value };
                    setForm({ ...form, variants: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#666666] mb-1">
                  SKU
                </label>
                <input
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, sku: e.target.value };
                    setForm({ ...form, variants: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#666666] mb-1">
                  Price (₹)
                </label>
                <input
                  type="number"
                  placeholder="Price"
                  value={v.price_inr}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, price_inr: Number(e.target.value) };
                    setForm({ ...form, variants: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#666666] mb-1">
                  MRP (₹)
                </label>
                <input
                  type="number"
                  placeholder="MRP"
                  value={v.mrp_inr}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, mrp_inr: Number(e.target.value) };
                    setForm({ ...form, variants: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-[#666666] mb-1">
                  Stock
                </label>
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, stock: Number(e.target.value) };
                    setForm({ ...form, variants: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs"
                />
              </div>
              <button
                type="button"
                disabled={form.variants.length <= 1}
                onClick={() => {
                  const next = form.variants.filter((_, i) => i !== idx);
                  setForm({ ...form, variants: next });
                }}
                className="h-8 rounded-lg border border-[#F5C6B8] text-xs font-semibold text-[#C65328] hover:bg-[#FCECE7] disabled:opacity-30"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Flags & SEO */}
        <div className="flex flex-wrap gap-5 text-xs font-semibold pt-2">
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Active
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
            />
            Featured
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.is_bestseller}
              onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
            />
            Bestseller
          </label>
          <label className="flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={form.is_combo}
              onChange={(e) => setForm({ ...form, is_combo: e.target.checked })}
            />
            Combo Box
          </label>
        </div>

        <div className="space-y-3 pt-3 border-t border-[#EEEEEE]">
          <div className="text-xs font-bold uppercase text-[#666666]">
            Product SEO Metadata
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                SEO Meta Title
              </label>
              <input
                placeholder="SEO Meta Title"
                value={form.meta_title}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                SEO Keywords
              </label>
              <input
                placeholder="SEO Keywords"
                value={form.meta_keywords}
                onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              SEO Meta Description
            </label>
            <textarea
              rows={2}
              placeholder="SEO Meta Description"
              value={form.meta_description}
              onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Create Product" : "Save Product Changes"}
          </button>
          <Link
            href="/admin/products"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
