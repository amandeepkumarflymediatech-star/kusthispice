"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Images, Link as LinkIcon, Plus, Sparkles, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Banner } from "@/lib/types";

export function AdminBannersTab() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [filter, setFilter] = useState<"all" | "hero" | "promo">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return banners;
    if (filter === "promo") return banners.filter((b) => b.placement === "promo");
    return banners.filter((b) => b.placement !== "promo");
  }, [banners, filter]);

  const pager = usePagination(filtered, 8);

  async function load() {
    const res = await fetch("/api/admin/marketing");
    const data = await res.json();
    setBanners(data.banners || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(b: Banner) {
    const confirmed = await swalConfirmDelete(
      `Delete banner "${b.title || `Banner #${b.id}`}"?`
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/marketing?kind=banner&id=${b.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed", "Could not remove banner.");
      return;
    }
    await swalToast("Banner deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Storefront Banners ({banners.length})
          </h2>
          <p className="text-xs text-[#666666]">
            Manage Top Hero Slider images and Mid-Page Discount / Promo Banners with click-to-redirect URLs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/banners/new?mode=bulk"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-bold transition-colors"
          >
            <Images className="w-4 h-4" />
            Bulk Upload
          </Link>
          <Link
            href="/admin/banners/new?placement=promo"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#8A5C2E] bg-[#FDF6EC] text-[#694822] hover:bg-[#F6E8C8] text-xs font-bold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" /> Add Discount / Promo Banner
          </Link>
          <Link
            href="/admin/banners/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" /> Add Hero Banner
          </Link>
        </div>
      </div>

      {/* Banner Dimension Reference Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4 text-xs">
        <div className="rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] p-3 space-y-1">
          <div className="font-bold text-[#111111]">Top Hero Banner Slider (Full Viewport Width)</div>
          <div className="text-[#555555]">
            • <strong>Full-Bleed Image:</strong> 1920 × 624 px (renders full-width at natural height — zero cropping)
          </div>
          <div className="text-[#555555]">
            • <strong>Editorial + Image Card:</strong> 820 × 700 px (4:3.4 inside white card)
          </div>
        </div>
        <div className="rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] p-3 space-y-1">
          <div className="font-bold text-[#111111]">Mid-Page Discount &amp; Promo Section (1284 px inner width)</div>
          <div className="text-[#555555]">
            • <strong>Slider Mode:</strong> 1284 × 370 px / 2568 × 740 px retina (600 × 480 px editorial)
          </div>
          <div className="text-[#555555]">
            • <strong>Multi-Panel Grid Mode:</strong> 1280 × 720 px image (16:9) or 600 × 600 px card (1:1)
          </div>
        </div>
      </div>

      {/* Placement Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `All (${banners.length})` },
          {
            key: "hero",
            label: `Top Hero Slider (${banners.filter((b) => b.placement !== "promo").length})`,
          },
          {
            key: "promo",
            label: `Mid-Page Promo / Discount (${banners.filter((b) => b.placement === "promo").length})`,
          },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setFilter(item.key as "all" | "hero" | "promo");
              pager.setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              filter === item.key
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#666666] border-[#E5E5E5] hover:border-[#111111]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Banner</th>
                <th className="p-3.5">Placement</th>
                <th className="p-3.5">Redirect Link</th>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((b) => {
                const isImg = b.badge === "__IMAGE_ONLY__" || !b.title?.trim();
                const isPromo = b.placement === "promo";
                return (
                  <tr key={b.id} className="hover:bg-[#FAFAFA]/60">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={b.image_url}
                          alt={b.title || "Banner"}
                          className="w-20 h-11 rounded-lg object-cover border border-[#E5E5E5] bg-[#FAFAFA] shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-[#111111] flex items-center gap-2">
                            {isImg ? "Full-Bleed Image Banner" : b.title}
                            <span className="px-2 py-0.5 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-[10px] font-bold text-[#666666]">
                              {isImg ? "Image" : "Discount / Editorial"}
                            </span>
                          </div>
                          {!isImg && b.badge && b.badge !== "__IMAGE_ONLY__" && (
                            <div className="text-[11px] font-semibold text-[#8A5C2E] mt-0.5">
                              {b.badge}
                            </div>
                          )}
                          {!isImg && b.subtitle && (
                            <div className="text-xs text-[#666666] line-clamp-1">
                              {b.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          isPromo
                            ? "bg-[#FDF6EC] text-[#694822] border border-[#EED9B8]"
                            : "bg-[#F3F4F6] text-[#111111]"
                        }`}
                      >
                        {isPromo ? "Mid-Page Promo" : "Hero Slider"}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-[#111111]">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <LinkIcon className="w-3 h-3 text-[#8A5C2E]" />
                        {b.cta_href}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-[#666666]">{b.sort_order}</td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          b.is_active
                            ? "bg-[#E7F5EE] text-[#111111]"
                            : "bg-[#EEEEEE] text-[#666666]"
                        }`}
                      >
                        {b.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <Link
                        href={`/admin/banners/${b.id}/edit`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-[#666666]">
                    No banners in this section yet.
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
