"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Edit3, Eye, Plus, Search, Star, Trash2, Upload, X } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Category, Product } from "@/lib/types";

const emptyProduct = {
  id: 0,
  category_id: 1,
  name: "",
  slug: "",
  subtitle: "",
  short_description: "",
  description: "",
  origin: "",
  heat_level: "mild" as Product["heat_level"],
  ingredients: "",
  culinary_uses: "",
  storage_info: "",
  badge: "",
  image_url: "/images/products/turmeric-powder.jpg",
  gallery_json: ["/images/products/turmeric-powder.jpg"] as string[],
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

export function AdminProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<typeof emptyProduct | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);
  const [extraUrl, setExtraUrl] = useState("");
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category_name || "").toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [products, search]);

  const pager = usePagination(filteredProducts, 8);

  async function load() {
    const [pRes, cRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/categories"),
    ]);
    const pData = await pRes.json();
    const cData = await cRes.json();
    setProducts(pData.products || []);
    setCategories(cData.categories || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const file of files) {
        fd.append("files", file);
      }
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      const uploadedUrls: string[] = Array.isArray(data.urls)
        ? data.urls
        : data.url
        ? [data.url]
        : [];
      if (uploadedUrls.length > 0) {
        const merged = Array.from(
          new Set([...(editing.gallery_json || []), ...uploadedUrls])
        );
        const primary =
          editing.image_url && !editing.image_url.includes("spice-jar-studio.svg")
            ? editing.image_url
            : merged[0];
        setEditing({
          ...editing,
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
    if (!trimmed || !editing) return;
    const merged = Array.from(new Set([...(editing.gallery_json || []), trimmed]));
    setEditing({
      ...editing,
      image_url: editing.image_url || trimmed,
      gallery_json: merged,
    });
    setExtraUrl("");
  }

  function setPrimaryImage(url: string) {
    if (!editing) return;
    const rest = editing.gallery_json.filter((u) => u !== url);
    setEditing({
      ...editing,
      image_url: url,
      gallery_json: [url, ...rest],
    });
  }

  function moveGalleryImage(idx: number, dir: -1 | 1) {
    if (!editing) return;
    const target = idx + dir;
    if (target < 0 || target >= editing.gallery_json.length) return;
    const next = [...editing.gallery_json];
    [next[idx], next[target]] = [next[target], next[idx]];
    setEditing({
      ...editing,
      image_url: next[0] || editing.image_url,
      gallery_json: next,
    });
  }

  function removeGalleryImage(url: string) {
    if (!editing) return;
    const next = editing.gallery_json.filter((u) => u !== url);
    const nextPrimary =
      editing.image_url === url ? next[0] || "" : editing.image_url;
    setEditing({
      ...editing,
      image_url: nextPrimary,
      gallery_json: next,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const isNew = editing.id === 0;
    const url = isNew ? "/api/admin/products" : `/api/admin/products/${editing.id}`;
    const res = await fetch(url, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save product", data.error || "Please check product details.");
      return;
    }
    setEditing(null);
    await swalToast(isNew ? "Product created" : "Product updated");
    await load();
  }

  async function handleDelete(product: Product) {
    const confirmed = await swalConfirmDelete(
      `Delete "${product.name}"?`,
      "This will permanently remove the spice product and its variants."
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    if (!res.ok) {
      await swalError("Delete failed", "Could not delete this product.");
      return;
    }
    if (viewing?.id === product.id) setViewing(null);
    await swalToast("Product deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Products &amp; Pack Variants ({products.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5A665E] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search products..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E4DCCB] bg-white text-xs outline-none focus:border-[#143322]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setViewing(null);
              setEditing({
                ...emptyProduct,
                category_id: categories[0]?.id || 1,
              });
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" />
            Add Product
          </button>
        </div>
      </div>

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-[#F2ECE0] pb-3">
            <div className="flex items-center gap-4">
              <img
                src={viewing.image_url}
                alt={viewing.name}
                className="w-16 h-16 rounded-xl object-contain bg-[#FAF7F0] border border-[#E4DCCB] p-1"
              />
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#143322]">
                  {viewing.name}
                </h3>
                <div className="text-xs text-[#5A665E]">
                  /{viewing.slug} · {viewing.category_name} · Origin: {viewing.origin || "—"}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setViewing(null)}
              className="text-xs font-bold text-[#5A665E] hover:text-[#143322]"
            >
              Close
            </button>
          </div>
          {viewing.short_description && (
            <p className="text-sm text-[#45544B]">{viewing.short_description}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {viewing.variants.map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-[#FAF7F0] border border-[#E4DCCB]">
                <div className="font-bold text-[#143322]">{v.label} ({v.sku})</div>
                <div className="text-[#5A665E] mt-0.5">
                  ₹{Number(v.price_inr).toFixed(0)} (MRP ₹{Number(v.mrp_inr).toFixed(0)}) · Stock: {v.stock}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-[#D4A24C] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#F2ECE0] pb-3">
            <h3 className="font-serif-display text-xl font-bold text-[#143322]">
              {editing.id === 0 ? "Create New Spice Product" : `Edit: ${editing.name}`}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[#5A665E] hover:underline"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Product Name *"
              value={editing.name}
              onChange={(e) => {
                const name = e.target.value;
                setEditing({
                  ...editing,
                  name,
                  slug:
                    editing.id === 0
                      ? name
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "")
                      : editing.slug,
                });
              }}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              required
              placeholder="URL Slug *"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <select
              value={editing.category_id}
              onChange={(e) =>
                setEditing({ ...editing, category_id: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              placeholder="Subtitle"
              value={editing.subtitle}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Origin (e.g. Lakadong, Meghalaya)"
              value={editing.origin}
              onChange={(e) => setEditing({ ...editing, origin: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <select
              value={editing.heat_level}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  heat_level: e.target.value as Product["heat_level"],
                })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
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
              value={editing.badge}
              onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              required
              placeholder="Primary Cover Image URL *"
              value={editing.image_url}
              onChange={(e) => {
                const url = e.target.value;
                const rest = editing.gallery_json.filter((u) => u !== editing.image_url);
                setEditing({
                  ...editing,
                  image_url: url,
                  gallery_json: url ? [url, ...rest] : rest,
                });
              }}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>

          {/* Multi-Image Product Gallery Manager */}
          <div className="rounded-xl border border-[#E4DCCB] bg-[#FAF7F0] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#143322]">
                  Product Images Gallery ({editing.gallery_json.length})
                </div>
                <div className="text-[11px] text-[#5A665E]">
                  Select multiple photos at once. The primary image appears on product cards; all images appear in the product gallery.
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#143322] text-white text-xs font-bold cursor-pointer hover:bg-[#0B1F14]">
                <Upload className="w-3.5 h-3.5 text-[#D4A24C]" />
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
                className="flex-1 px-3 py-2 rounded-xl border border-[#E4DCCB] bg-white text-xs"
              />
              <button
                type="button"
                onClick={addGalleryUrl}
                className="px-4 py-2 rounded-xl border border-[#143322] text-xs font-bold text-[#143322] hover:bg-white"
              >
                Add URL
              </button>
            </div>

            {editing.gallery_json.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-1">
                {editing.gallery_json.map((imgUrl, idx) => {
                  const isPrimary = imgUrl === editing.image_url;
                  return (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className={`rounded-xl border bg-white p-2 flex flex-col gap-2 ${
                        isPrimary ? "border-[#143322] ring-1 ring-[#143322]" : "border-[#E4DCCB]"
                      }`}
                    >
                      <div className="relative aspect-square rounded-lg bg-white overflow-hidden">
                        <img
                          src={imgUrl}
                          alt=""
                          className="w-full h-full object-contain p-1"
                        />
                        {isPrimary && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#143322] text-[#D4A24C] text-[9px] font-bold uppercase">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(imgUrl)}
                          title="Remove image"
                          className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-[#C65328] hover:bg-[#FCECE7] border border-[#E4DCCB]"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveGalleryImage(idx, -1)}
                          className="p-1 rounded border border-[#E4DCCB] disabled:opacity-30"
                          title="Move left"
                        >
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(imgUrl)}
                          className={`flex-1 inline-flex items-center justify-center gap-1 py-1 rounded text-[10px] font-bold ${
                            isPrimary
                              ? "bg-[#E7F5EE] text-[#143322]"
                              : "bg-[#FAF7F0] text-[#5A665E] hover:text-[#143322]"
                          }`}
                        >
                          <Star className="w-2.5 h-2.5" />
                          {isPrimary ? "Cover" : "Set Cover"}
                        </button>
                        <button
                          type="button"
                          disabled={idx === editing.gallery_json.length - 1}
                          onClick={() => moveGalleryImage(idx, 1)}
                          className="p-1 rounded border border-[#E4DCCB] disabled:opacity-30"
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
            value={editing.short_description}
            onChange={(e) =>
              setEditing({ ...editing, short_description: e.target.value })
            }
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
          />
          <textarea
            rows={3}
            placeholder="Full description"
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              placeholder="Ingredients"
              value={editing.ingredients}
              onChange={(e) => setEditing({ ...editing, ingredients: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Culinary Uses"
              value={editing.culinary_uses}
              onChange={(e) => setEditing({ ...editing, culinary_uses: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>

          {/* Variants */}
          <div className="space-y-2 pt-2 border-t border-[#F2ECE0]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[#5A665E]">
                Pack Sizes &amp; Pricing (INR)
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    variants: [
                      ...editing.variants,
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
                className="text-xs font-bold text-[#143322] hover:underline"
              >
                + Add Variant
              </button>
            </div>
            {editing.variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                <input
                  placeholder="Label (100g)"
                  value={v.label}
                  onChange={(e) => {
                    const next = [...editing.variants];
                    next[idx] = { ...v, label: e.target.value };
                    setEditing({ ...editing, variants: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E4DCCB] text-xs"
                />
                <input
                  placeholder="SKU"
                  value={v.sku}
                  onChange={(e) => {
                    const next = [...editing.variants];
                    next[idx] = { ...v, sku: e.target.value };
                    setEditing({ ...editing, variants: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E4DCCB] text-xs"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={v.price_inr}
                  onChange={(e) => {
                    const next = [...editing.variants];
                    next[idx] = { ...v, price_inr: Number(e.target.value) };
                    setEditing({ ...editing, variants: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E4DCCB] text-xs"
                />
                <input
                  type="number"
                  placeholder="MRP"
                  value={v.mrp_inr}
                  onChange={(e) => {
                    const next = [...editing.variants];
                    next[idx] = { ...v, mrp_inr: Number(e.target.value) };
                    setEditing({ ...editing, variants: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E4DCCB] text-xs"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => {
                    const next = [...editing.variants];
                    next[idx] = { ...v, stock: Number(e.target.value) };
                    setEditing({ ...editing, variants: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E4DCCB] text-xs"
                />
                <button
                  type="button"
                  disabled={editing.variants.length <= 1}
                  onClick={() => {
                    const next = editing.variants.filter((_, i) => i !== idx);
                    setEditing({ ...editing, variants: next });
                  }}
                  className="text-xs text-[#C65328] disabled:opacity-30"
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
                checked={editing.is_active}
                onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              />
              Active
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.is_featured}
                onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.is_bestseller}
                onChange={(e) =>
                  setEditing({ ...editing, is_bestseller: e.target.checked })
                }
              />
              Bestseller
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={editing.is_combo}
                onChange={(e) => setEditing({ ...editing, is_combo: e.target.checked })}
              />
              Combo Box
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F2ECE0]">
            <input
              placeholder="SEO Meta Title"
              value={editing.meta_title}
              onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
            />
            <input
              placeholder="SEO Meta Description"
              value={editing.meta_description}
              onChange={(e) =>
                setEditing({ ...editing, meta_description: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
            />
            <input
              placeholder="SEO Keywords"
              value={editing.meta_keywords}
              onChange={(e) => setEditing({ ...editing, meta_keywords: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
            />
          </div>

          <button type="submit" className="px-6 py-2.5 rounded-full btn-primary text-sm font-bold">
            Save Product
          </button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price &amp; Variants</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE0]">
              {pager.pagedItems.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF7F0]/60">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-10 h-10 rounded-lg object-contain bg-[#FAF7F0] border border-[#E4DCCB] shrink-0"
                    />
                    <div>
                      <div className="font-semibold text-[#143322]">{p.name}</div>
                      <div className="text-[11px] text-[#5A665E]">/{p.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3.5 text-xs text-[#5A665E]">{p.category_name}</td>
                <td className="p-3.5 text-xs">
                  <div className="font-bold text-[#143322]">
                    ₹{Number(p.variants[0]?.price_inr || 0).toFixed(0)}
                  </div>
                  <div className="text-[11px] text-[#5A665E]">
                    {p.variants.length} pack variant{p.variants.length === 1 ? "" : "s"}
                  </div>
                </td>
                <td className="p-3.5 text-xs">
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      p.is_active
                        ? "bg-[#E7F5EE] text-[#143322]"
                        : "bg-[#F2ECE0] text-[#5A665E]"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(null);
                      setViewing(p);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5A665E] hover:text-[#143322]"
                  >
                    <Eye className="w-3.5 h-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewing(null);
                      let parsedGallery: string[] = [p.image_url];
                      try {
                        const raw =
                          typeof p.gallery_json === "string"
                            ? JSON.parse(p.gallery_json)
                            : p.gallery_json;
                        if (Array.isArray(raw) && raw.length > 0) {
                          parsedGallery = Array.from(
                            new Set([p.image_url, ...raw].filter(Boolean))
                          );
                        }
                      } catch {
                        // fallback to primary image
                      }
                      setEditing({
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
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </td>
              </tr>
            ))}
            </tbody>
          </table>
        </div>
        <AdminPagination
          page={pager.page}
          totalPages={pager.totalPages}
          totalItems={pager.totalItems}
          pageSize={pager.pageSize}
          onPageChange={pager.setPage}
          onPageSizeChange={pager.setPageSize}
        />
      </div>
    </div>
  );
}
