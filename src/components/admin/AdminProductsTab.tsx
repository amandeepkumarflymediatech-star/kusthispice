"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Eye, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Product } from "@/lib/types";

export function AdminProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [viewing, setViewing] = useState<Product | null>(null);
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
    const pRes = await fetch("/api/admin/products");
    const pData = await pRes.json();
    setProducts(pData.products || []);
  }

  useEffect(() => {
    load();
  }, []);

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
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          Products &amp; Pack Variants ({products.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search products..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" />
            Add Product
          </Link>
        </div>
      </div>

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="flex items-start justify-between gap-4 border-b border-[#EEEEEE] pb-3">
            <div className="flex items-center gap-4">
              <img
                src={viewing.image_url}
                alt={viewing.name}
                className="w-16 h-16 rounded-xl object-contain bg-[#FAFAFA] border border-[#E5E5E5] p-1"
              />
              <div>
                <h3 className="font-serif-display text-xl font-bold text-[#111111]">
                  {viewing.name}
                </h3>
                <div className="text-xs text-[#666666]">
                  /{viewing.slug} · {viewing.category_name} · Origin: {viewing.origin || "—"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/admin/products/${viewing.id}/edit`}
                className="text-xs font-bold text-[#111111] hover:underline"
              >
                Edit Product
              </Link>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-xs font-bold text-[#666666] hover:text-[#111111]"
              >
                Close
              </button>
            </div>
          </div>
          {viewing.short_description && (
            <p className="text-sm text-[#45544B]">{viewing.short_description}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {viewing.variants.map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                <div className="font-bold text-[#111111]">
                  {v.label} ({v.sku})
                </div>
                <div className="text-[#666666] mt-0.5">
                  ₹{Number(v.price_inr).toFixed(0)} (MRP ₹{Number(v.mrp_inr).toFixed(0)}) · Stock: {v.stock}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price &amp; Variants</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="w-10 h-10 rounded-lg object-contain bg-[#FAFAFA] border border-[#E5E5E5] shrink-0"
                      />
                      <div>
                        <div className="font-semibold text-[#111111]">{p.name}</div>
                        <div className="text-[11px] text-[#666666]">/{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-xs text-[#666666]">{p.category_name}</td>
                  <td className="p-3.5 text-xs">
                    <div className="font-bold text-[#111111]">
                      ₹{Number(p.variants[0]?.price_inr || 0).toFixed(0)}
                    </div>
                    <div className="text-[11px] text-[#666666]">
                      {p.variants.length} pack variant{p.variants.length === 1 ? "" : "s"}
                    </div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        p.is_active
                          ? "bg-[#E7F5EE] text-[#111111]"
                          : "bg-[#EEEEEE] text-[#666666]"
                      }`}
                    >
                      {p.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewing(p)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#666666] hover:text-[#111111]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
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
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                    No products found.
                  </td>
                </tr>
              )}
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
