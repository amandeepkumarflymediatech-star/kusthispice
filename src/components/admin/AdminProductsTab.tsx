"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Upload, Edit3 } from "lucide-react";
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
  image_url: "/images/spice-jar-studio.svg",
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
  const [msg, setMsg] = useState<string | null>(null);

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
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.url) setEditing({ ...editing, image_url: data.url });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    const isNew = editing.id === 0;
    const url = isNew ? "/api/admin/products" : `/api/admin/products/${editing.id}`;
    const res = await fetch(url, {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed to save product");
      return;
    }
    setEditing(null);
    setMsg("Product saved to MySQL.");
    await load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Products &amp; Pack Variants ({products.length})
        </h2>
        <button
          type="button"
          onClick={() =>
            setEditing({
              ...emptyProduct,
              category_id: categories[0]?.id || 1,
            })
          }
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
        >
          <Plus className="w-4 h-4 text-[#D4A24C]" />
          Add Product
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-[#E7F5EE] text-[#143322] text-xs font-semibold">
          {msg}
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
              placeholder="Badge (e.g. Bestseller, Save 18%)"
              value={editing.badge}
              onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <div className="flex items-center gap-2">
              <input
                required
                placeholder="Image URL"
                value={editing.image_url}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#143322] text-xs font-bold cursor-pointer hover:bg-[#FAF7F0]">
                <Upload className="w-3.5 h-3.5" />
                Upload
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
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

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
            <tr>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5 font-semibold text-[#143322]">{p.name}</td>
                <td className="p-3.5 text-xs text-[#5A665E]">{p.category_name}</td>
                <td className="p-3.5 text-xs font-bold">
                  ₹{Number(p.variants[0]?.price_inr || 0).toFixed(0)}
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
                <td className="p-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() =>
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
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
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
    </div>
  );
}
