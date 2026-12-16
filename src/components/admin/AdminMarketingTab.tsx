"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Banner, Coupon, Testimonial } from "@/lib/types";

export function AdminMarketingTab() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const [bannerForm, setBannerForm] = useState<{
    id: number;
    title: string;
    subtitle: string;
    badge: string;
    cta_label: string;
    cta_href: string;
    image_url: string;
    sort_order: number;
    is_active: boolean;
  } | null>(null);

  const [couponForm, setCouponForm] = useState<{
    id: number;
    code: string;
    description: string;
    discount_type: "percent" | "flat";
    discount_value: number;
    min_order_inr: number;
    max_discount_inr: string;
    is_active: boolean;
  } | null>(null);

  const [testimonialForm, setTestimonialForm] = useState<{
    id: number;
    customer_name: string;
    customer_role: string;
    quote: string;
    rating: number;
    product_name: string;
    sort_order: number;
    is_active: boolean;
  } | null>(null);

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

  async function saveBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!bannerForm) return;
    const isNew = bannerForm.id === 0;
    const res = await fetch("/api/admin/marketing", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "banner",
        id: bannerForm.id,
        data: bannerForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save banner", data.error);
      return;
    }
    setBannerForm(null);
    await swalToast(isNew ? "Banner created" : "Banner updated");
    await load();
  }

  async function saveCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponForm) return;
    const isNew = couponForm.id === 0;
    const res = await fetch("/api/admin/marketing", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "coupon",
        id: couponForm.id,
        data: {
          ...couponForm,
          max_discount_inr: couponForm.max_discount_inr
            ? Number(couponForm.max_discount_inr)
            : null,
        },
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save coupon", data.error);
      return;
    }
    setCouponForm(null);
    await swalToast(isNew ? "Coupon created" : "Coupon updated");
    await load();
  }

  async function saveTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!testimonialForm) return;
    const isNew = testimonialForm.id === 0;
    const res = await fetch("/api/admin/marketing", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "testimonial",
        id: testimonialForm.id,
        data: testimonialForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Failed to save testimonial", data.error);
      return;
    }
    setTestimonialForm(null);
    await swalToast(isNew ? "Testimonial added" : "Testimonial updated");
    await load();
  }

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
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Homepage Hero Banners ({banners.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setBannerForm({
                id: 0,
                title: "",
                subtitle: "",
                badge: "",
                cta_label: "Shop Now",
                cta_href: "/collections/products",
                image_url: "/images/hero-spices.svg",
                sort_order: banners.length + 1,
                is_active: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Banner
          </button>
        </div>

        {bannerForm && (
          <form
            onSubmit={saveBanner}
            className="bg-white rounded-2xl border border-[#D4A24C] p-5 space-y-3"
          >
            <div className="flex justify-between items-center border-b border-[#F2ECE0] pb-2">
              <h3 className="font-serif-display text-lg font-bold text-[#143322]">
                {bannerForm.id === 0 ? "Create Hero Banner" : `Edit Banner`}
              </h3>
              <button
                type="button"
                onClick={() => setBannerForm(null)}
                className="text-xs text-[#5A665E]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Headline *"
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                placeholder="Subtitle"
                value={bannerForm.subtitle}
                onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                placeholder="Image URL"
                value={bannerForm.image_url}
                onChange={(e) => setBannerForm({ ...bannerForm, image_url: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
              <input
                placeholder="CTA Label"
                value={bannerForm.cta_label}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_label: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
              />
              <input
                placeholder="CTA Link"
                value={bannerForm.cta_href}
                onChange={(e) => setBannerForm({ ...bannerForm, cta_href: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
              />
              <input
                type="number"
                placeholder="Sort Order"
                value={bannerForm.sort_order}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, sort_order: Number(e.target.value) })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-[#143322]">
                <input
                  type="checkbox"
                  checked={bannerForm.is_active}
                  onChange={(e) =>
                    setBannerForm({ ...bannerForm, is_active: e.target.checked })
                  }
                />
                Active Slide
              </label>
            </div>
            <button type="submit" className="px-5 py-2 rounded-full btn-primary text-xs font-bold">
              {bannerForm.id === 0 ? "Create Banner" : "Update Banner"}
            </button>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                <tr>
                  <th className="p-3.5">Banner Title</th>
                  <th className="p-3.5">CTA</th>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE0]">
                {bannersPager.pagedItems.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF7F0]/60">
                    <td className="p-3.5">
                      <div className="font-semibold text-[#143322]">{b.title}</div>
                      <div className="text-xs text-[#5A665E]">{b.subtitle}</div>
                    </td>
                    <td className="p-3.5 text-xs text-[#5A665E]">
                      {b.cta_label} ({b.cta_href})
                    </td>
                    <td className="p-3.5 text-xs text-[#5A665E]">{b.sort_order}</td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          b.is_active
                            ? "bg-[#E7F5EE] text-[#143322]"
                            : "bg-[#F2ECE0] text-[#5A665E]"
                        }`}
                      >
                        {b.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setBannerForm({
                            id: b.id,
                            title: b.title,
                            subtitle: b.subtitle || "",
                            badge: b.badge || "",
                            cta_label: b.cta_label || "Shop Now",
                            cta_href: b.cta_href || "/collections/products",
                            image_url: b.image_url,
                            sort_order: b.sort_order,
                            is_active: Boolean(b.is_active),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => del("banner", b.id, b.title)}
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
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Promo Coupons ({coupons.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setCouponForm({
                id: 0,
                code: "",
                description: "",
                discount_type: "percent",
                discount_value: 10,
                min_order_inr: 299,
                max_discount_inr: "",
                is_active: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Coupon
          </button>
        </div>

        {couponForm && (
          <form
            onSubmit={saveCoupon}
            className="bg-white rounded-2xl border border-[#D4A24C] p-5 space-y-3"
          >
            <div className="flex justify-between items-center border-b border-[#F2ECE0] pb-2">
              <h3 className="font-serif-display text-lg font-bold text-[#143322]">
                {couponForm.id === 0 ? "Create Coupon" : `Edit Coupon: ${couponForm.code}`}
              </h3>
              <button
                type="button"
                onClick={() => setCouponForm(null)}
                className="text-xs text-[#5A665E]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                required
                placeholder="Code (e.g. KUSTHI10) *"
                value={couponForm.code}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm uppercase"
              />
              <select
                value={couponForm.discount_type}
                onChange={(e) =>
                  setCouponForm({
                    ...couponForm,
                    discount_type: e.target.value as "percent" | "flat",
                  })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                required
                placeholder="Discount Value *"
                value={couponForm.discount_value}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                type="number"
                placeholder="Min Order (₹)"
                value={couponForm.min_order_inr}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, min_order_inr: Number(e.target.value) })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <input
                placeholder="Description"
                value={couponForm.description}
                onChange={(e) =>
                  setCouponForm({ ...couponForm, description: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs sm:col-span-2"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-[#143322]">
                <input
                  type="checkbox"
                  checked={couponForm.is_active}
                  onChange={(e) =>
                    setCouponForm({ ...couponForm, is_active: e.target.checked })
                  }
                />
                Active Coupon
              </label>
            </div>
            <button type="submit" className="px-5 py-2 rounded-full btn-primary text-xs font-bold">
              {couponForm.id === 0 ? "Create Coupon" : "Update Coupon"}
            </button>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                <tr>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Discount</th>
                  <th className="p-3.5">Min Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE0]">
                {couponsPager.pagedItems.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF7F0]/60">
                    <td className="p-3.5">
                      <div className="font-bold text-[#143322]">{c.code}</div>
                      {c.description && (
                        <div className="text-xs text-[#5A665E]">{c.description}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-xs font-bold text-[#143322]">
                      {c.discount_value}
                      {c.discount_type === "percent" ? "%" : "₹"} off
                    </td>
                    <td className="p-3.5 text-xs text-[#5A665E]">
                      ₹{Number(c.min_order_inr).toFixed(0)}
                    </td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          c.is_active
                            ? "bg-[#E7F5EE] text-[#143322]"
                            : "bg-[#F2ECE0] text-[#5A665E]"
                        }`}
                      >
                        {c.is_active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setCouponForm({
                            id: c.id,
                            code: c.code,
                            description: c.description || "",
                            discount_type: c.discount_type,
                            discount_value: Number(c.discount_value),
                            min_order_inr: Number(c.min_order_inr),
                            max_discount_inr: c.max_discount_inr
                              ? String(c.max_discount_inr)
                              : "",
                            is_active: Boolean(c.is_active),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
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
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Customer Testimonials ({testimonials.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setTestimonialForm({
                id: 0,
                customer_name: "",
                customer_role: "",
                quote: "",
                rating: 5,
                product_name: "",
                sort_order: testimonials.length + 1,
                is_active: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Testimonial
          </button>
        </div>

        {testimonialForm && (
          <form
            onSubmit={saveTestimonial}
            className="bg-white rounded-2xl border border-[#D4A24C] p-5 space-y-3"
          >
            <div className="flex justify-between items-center border-b border-[#F2ECE0] pb-2">
              <h3 className="font-serif-display text-lg font-bold text-[#143322]">
                {testimonialForm.id === 0 ? "Add Testimonial" : `Edit Testimonial`}
              </h3>
              <button
                type="button"
                onClick={() => setTestimonialForm(null)}
                className="text-xs text-[#5A665E]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Customer Name *"
                value={testimonialForm.customer_name}
                onChange={(e) =>
                  setTestimonialForm({ ...testimonialForm, customer_name: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                placeholder="Role / City"
                value={testimonialForm.customer_role}
                onChange={(e) =>
                  setTestimonialForm({ ...testimonialForm, customer_role: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                placeholder="Spice Purchased"
                value={testimonialForm.product_name}
                onChange={(e) =>
                  setTestimonialForm({ ...testimonialForm, product_name: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Quote *"
              value={testimonialForm.quote}
              onChange={(e) =>
                setTestimonialForm({ ...testimonialForm, quote: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-xs font-bold text-[#5A665E]">
                Rating:
                <select
                  value={testimonialForm.rating}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, rating: Number(e.target.value) })
                  }
                  className="ml-2 px-2.5 py-1 rounded-lg border border-[#E4DCCB] text-xs"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs font-bold text-[#143322]">
                <input
                  type="checkbox"
                  checked={testimonialForm.is_active}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, is_active: e.target.checked })
                  }
                />
                Show on Storefront
              </label>
              <button
                type="submit"
                className="ml-auto px-5 py-2 rounded-full btn-primary text-xs font-bold"
              >
                {testimonialForm.id === 0 ? "Save Testimonial" : "Update Testimonial"}
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Quote</th>
                  <th className="p-3.5">Rating</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE0]">
                {testimonialsPager.pagedItems.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAF7F0]/60">
                    <td className="p-3.5">
                      <div className="font-semibold text-[#143322]">{t.customer_name}</div>
                      <div className="text-[11px] text-[#5A665E]">
                        {t.customer_role || t.product_name || "Verified Buyer"}
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-[#5A665E] max-w-md">{t.quote}</td>
                    <td className="p-3.5 text-xs font-bold text-[#D4A24C]">{t.rating} ★</td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          t.is_active
                            ? "bg-[#E7F5EE] text-[#143322]"
                            : "bg-[#F2ECE0] text-[#5A665E]"
                        }`}
                      >
                        {t.is_active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialForm({
                            id: t.id,
                            customer_name: t.customer_name,
                            customer_role: t.customer_role || "",
                            quote: t.quote,
                            rating: t.rating,
                            product_name: t.product_name || "",
                            sort_order: t.sort_order,
                            is_active: Boolean(t.is_active),
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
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
