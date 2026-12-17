"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Images, Link as LinkIcon, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Banner, Coupon, Testimonial } from "@/lib/types";

export function AdminMarketingTab() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const bannersPager = usePagination(banners, 5);
  const couponsPager = usePagination(coupons, 5);
  const testimonialsPager = usePagination(testimonials, 5);

  async function load() {
    const res = await fetch("/api/admin/marketing");
    const data = await res.json();
    setBanners(data.banners || []);
    setCoupons(data.coupons || []);
    setTestimonials(data.testimonials || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function del(kind: "banner" | "coupon" | "testimonial", id: number, label: string) {
    const confirmed = await swalConfirmDelete(`Delete ${kind} "${label}"?`);
    if (!confirmed) return;
    const res = await fetch(`/api/admin/marketing?kind=${kind}&id=${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed", `Could not remove ${kind}.`);
      return;
    }
    await swalToast(`${kind[0].toUpperCase()}${kind.slice(1)} deleted`);
    await load();
  }

  return (
    <div className="space-y-10">
      {/* Banners */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
              Homepage Hero Banners ({banners.length})
            </h2>
            <p className="text-xs text-[#666666]">
              Upload single or multiple clickable banner images with custom redirect links.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/marketing/banners/new?mode=bulk"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-bold transition-colors"
            >
              <Images className="w-4 h-4" />
              Upload Multiple Banners
            </Link>
            <Link
              href="/admin/marketing/banners/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
            >
              <Plus className="w-4 h-4 text-[#E3B967]" /> Add Banner
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="p-3.5">Banner</th>
                  <th className="p-3.5">Redirect Link</th>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEE]">
                {bannersPager.pagedItems.map((b) => {
                  const isImg = b.badge === "__IMAGE_ONLY__" || !b.title?.trim();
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
                                {isImg ? "Image" : "Editorial"}
                              </span>
                            </div>
                            {!isImg && b.subtitle && (
                              <div className="text-xs text-[#666666] line-clamp-1">
                                {b.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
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
                          href={`/admin/marketing/banners/${b.id}/edit`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            del("banner", b.id, b.title || `Banner #${b.id}`)
                          }
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {banners.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                      No banners configured.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            page={bannersPager.page}
            totalPages={bannersPager.totalPages}
            totalItems={bannersPager.totalItems}
            pageSize={bannersPager.pageSize}
            onPageChange={bannersPager.setPage}
            onPageSizeChange={bannersPager.setPageSize}
          />
        </div>
      </section>

      {/* Coupons */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Promo Coupons ({coupons.length})
          </h2>
          <Link
            href="/admin/marketing/coupons/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" /> Add Coupon
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Discount</th>
                  <th className="p-3.5">Min Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEE]">
                {couponsPager.pagedItems.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFA]/60">
                    <td className="p-3.5">
                      <div className="font-bold text-[#111111]">{c.code}</div>
                      {c.description && (
                        <div className="text-xs text-[#666666]">{c.description}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-xs font-bold text-[#111111]">
                      {c.discount_value}
                      {c.discount_type === "percent" ? "%" : "₹"} off
                    </td>
                    <td className="p-3.5 text-xs text-[#666666]">
                      ₹{Number(c.min_order_inr).toFixed(0)}
                    </td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          c.is_active
                            ? "bg-[#E7F5EE] text-[#111111]"
                            : "bg-[#EEEEEE] text-[#666666]"
                        }`}
                      >
                        {c.is_active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <Link
                        href={`/admin/marketing/coupons/${c.id}/edit`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => del("coupon", c.id, c.code)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                      No promo coupons yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            page={couponsPager.page}
            totalPages={couponsPager.totalPages}
            totalItems={couponsPager.totalItems}
            pageSize={couponsPager.pageSize}
            onPageChange={couponsPager.setPage}
            onPageSizeChange={couponsPager.setPageSize}
          />
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Customer Testimonials ({testimonials.length})
          </h2>
          <Link
            href="/admin/marketing/testimonials/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" /> Add Testimonial
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Quote</th>
                  <th className="p-3.5">Rating</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEE]">
                {testimonialsPager.pagedItems.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAFAFA]/60">
                    <td className="p-3.5">
                      <div className="font-semibold text-[#111111]">{t.customer_name}</div>
                      <div className="text-[11px] text-[#666666]">
                        {t.customer_role || t.product_name || "Verified Buyer"}
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-[#666666] max-w-md">{t.quote}</td>
                    <td className="p-3.5 text-xs font-bold text-[#111111]">{t.rating} ★</td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          t.is_active
                            ? "bg-[#E7F5EE] text-[#111111]"
                            : "bg-[#EEEEEE] text-[#666666]"
                        }`}
                      >
                        {t.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <Link
                        href={`/admin/marketing/testimonials/${t.id}/edit`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => del("testimonial", t.id, t.customer_name)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {testimonials.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                      No testimonials yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination
            page={testimonialsPager.page}
            totalPages={testimonialsPager.totalPages}
            totalItems={testimonialsPager.totalItems}
            pageSize={testimonialsPager.pageSize}
            onPageChange={testimonialsPager.setPage}
            onPageSizeChange={testimonialsPager.setPageSize}
          />
        </div>
      </section>
    </div>
  );
}
