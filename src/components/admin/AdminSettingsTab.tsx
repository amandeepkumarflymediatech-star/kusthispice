"use client";

import React, { useEffect, useState } from "react";
import { MailCheck, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import type { Banner, Category, Coupon, Testimonial } from "@/lib/types";

export function AdminSettingsTab({ mode }: { mode: "settings" | "categories" | "marketing" | "messages" }) {
  if (mode === "categories") return <CategoriesManager />;
  if (mode === "marketing") return <MarketingManager />;
  if (mode === "messages") return <MessagesManager />;
  return <SettingsSeoManager />;
}

function CategoriesManager() {
  const [cats, setCats] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [desc, setDesc] = useState("");
  const catsPager = usePagination(cats, 8);

  async function load() {
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCats(data.categories || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, description: desc, sort_order: cats.length + 1 }),
    });
    setName("");
    setSlug("");
    setDesc("");
    await load();
  }

  async function removeCategory(id: number) {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!res.ok) alert("Category cannot be deleted while products are assigned to it.");
    await load();
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif-display text-2xl font-bold text-[#143322]">Categories</h2>
      <form onSubmit={addCategory} className="bg-white rounded-2xl border border-[#E4DCCB] p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          required
          placeholder="Category Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
          }}
          className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm"
        />
        <input
          required
          placeholder="Slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm"
        />
        <input
          placeholder="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-full btn-primary text-xs font-bold inline-flex items-center justify-center gap-1">
          <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Category
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="divide-y divide-[#F2ECE0]">
          {catsPager.pagedItems.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm text-[#143322]">{c.name}</div>
                <div className="text-xs text-[#5A665E]">/{c.slug} · {c.product_count ?? 0} products</div>
              </div>
              <button type="button" onClick={() => removeCategory(c.id)} className="text-xs text-[#C65328] font-bold inline-flex items-center gap-1">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          ))}
        </div>
        <AdminPagination
          page={catsPager.page}
          totalPages={catsPager.totalPages}
          totalItems={catsPager.totalItems}
          pageSize={catsPager.pageSize}
          onPageChange={catsPager.setPage}
          onPageSizeChange={catsPager.setPageSize}
        />
      </div>
    </div>
  );
}

function MarketingManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSub, setBannerSub] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponVal, setCouponVal] = useState(10);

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

  async function addBanner(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "banner",
        data: { title: bannerTitle, subtitle: bannerSub, image_url: "/images/hero-spices.svg" },
      }),
    });
    setBannerTitle("");
    setBannerSub("");
    await load();
  }

  async function addCoupon(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/marketing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "coupon",
        data: { code: couponCode, discount_type: "percent", discount_value: couponVal, min_order_inr: 299 },
      }),
    });
    setCouponCode("");
    await load();
  }

  async function del(kind: string, id: number) {
    await fetch(`/api/admin/marketing?kind=${kind}&id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">Homepage Hero Banners</h2>
        <form onSubmit={addBanner} className="bg-white rounded-2xl border border-[#E4DCCB] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Banner Headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm" />
          <input placeholder="Banner Subtitle" value={bannerSub} onChange={(e) => setBannerSub(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm" />
          <button type="submit" className="px-4 py-2 rounded-full btn-primary text-xs font-bold">Add Hero Slide</button>
        </form>
        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="divide-y divide-[#F2ECE0]">
            {bannersPager.pagedItems.map((b) => (
              <div key={b.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-[#143322]">{b.title}</div>
                  <div className="text-xs text-[#5A665E]">{b.subtitle}</div>
                </div>
                <button type="button" onClick={() => del("banner", b.id)} className="text-xs text-[#C65328] font-bold">Delete</button>
              </div>
            ))}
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
      </div>

      <div className="space-y-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">Promo Coupons</h2>
        <form onSubmit={addCoupon} className="bg-white rounded-2xl border border-[#E4DCCB] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Code (e.g. SPICE15)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm uppercase" />
          <input type="number" required placeholder="% Discount" value={couponVal} onChange={(e) => setCouponVal(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-sm" />
          <button type="submit" className="px-4 py-2 rounded-full btn-primary text-xs font-bold">Create Coupon</button>
        </form>
        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="divide-y divide-[#F2ECE0]">
            {couponsPager.pagedItems.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between text-sm">
                <span><strong>{c.code}</strong> · {c.discount_value}{c.discount_type === "percent" ? "%" : "₹"} off</span>
                <button type="button" onClick={() => del("coupon", c.id)} className="text-xs text-[#C65328] font-bold">Delete</button>
              </div>
            ))}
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
      </div>

      <div className="space-y-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">Testimonials ({testimonials.length})</h2>
        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="divide-y divide-[#F2ECE0]">
            {testimonialsPager.pagedItems.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <div className="font-bold text-[#143322]">{t.customer_name}</div>
                  <div className="text-xs text-[#5A665E]">{t.quote}</div>
                </div>
                <button type="button" onClick={() => del("testimonial", t.id)} className="text-xs text-[#C65328] font-bold shrink-0">Delete</button>
              </div>
            ))}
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
      </div>
    </div>
  );
}

function MessagesManager() {
  const [messages, setMessages] = useState<Array<{ id: number; name: string; email: string; subject: string; message: string; status: string }>>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: number; email: string; created_at: string }>>([]);

  const messagesPager = usePagination(messages, 5);
  const subsPager = usePagination(subscribers, 8);

  async function load() {
    const res = await fetch("/api/admin/messages");
    const data = await res.json();
    setMessages(data.messages || []);
    setSubscribers(data.subscribers || []);
  }
  useEffect(() => {
    load();
  }, []);

  async function markStatus(id: number, status: string) {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif-display text-2xl font-bold text-[#143322] mb-3">
          Contact Inquiries ({messages.length})
        </h2>
        <div className="space-y-3">
          {messagesPager.pagedItems.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-[#E4DCCB] p-5 space-y-2">
              <div className="flex justify-between items-center">
                <div className="font-bold text-sm text-[#143322]">{m.subject} — {m.name} ({m.email})</div>
                <select
                  value={m.status}
                  onChange={(e) => markStatus(m.id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-[#E4DCCB] text-xs font-semibold"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              </div>
              <p className="text-sm text-[#45544B]">{m.message}</p>
            </div>
          ))}
          {messages.length === 0 && <p className="text-sm text-[#5A665E]">No inquiries yet.</p>}
          {messages.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
              <AdminPagination
                page={messagesPager.page}
                totalPages={messagesPager.totalPages}
                totalItems={messagesPager.totalItems}
                pageSize={messagesPager.pageSize}
                onPageChange={messagesPager.setPage}
                onPageSizeChange={messagesPager.setPageSize}
              />
            </div>
          )}
        </div>
      </div>

      <div>
        <h2 className="font-serif-display text-2xl font-bold text-[#143322] mb-3">
          Newsletter Subscribers ({subscribers.length})
        </h2>
        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="divide-y divide-[#F2ECE0]">
            {subsPager.pagedItems.map((s) => (
              <div key={s.id} className="p-3.5 text-sm text-[#143322]">{s.email}</div>
            ))}
            {subscribers.length === 0 && <p className="p-4 text-sm text-[#5A665E]">No subscribers yet.</p>}
          </div>
          <AdminPagination
            page={subsPager.page}
            totalPages={subsPager.totalPages}
            totalItems={subsPager.totalItems}
            pageSize={subsPager.pageSize}
            onPageChange={subsPager.setPage}
            onPageSizeChange={subsPager.setPageSize}
          />
        </div>
      </div>
    </div>
  );
}

function SettingsSeoManager() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [seoPages, setSeoPages] = useState<Array<{ route_path: string; page_title: string; meta_description: string; meta_keywords: string }>>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [smtpResult, setSmtpResult] = useState<{ ok: boolean; message: string } | null>(null);
  const seoPager = usePagination(seoPages, 5);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        setSettings(data.settings || {});
        setSeoPages(data.seoPages || []);
      });
  }, []);

  async function saveAll(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings, seoPages }),
    });
    if (res.ok) setMsg("Site & SEO settings saved to MySQL.");
  }

  async function testSmtp() {
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test_smtp" }),
    });
    setSmtpResult(await res.json());
  }

  return (
    <form onSubmit={saveAll} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Dynamic Site, Shipping, Nodemailer &amp; SEO Settings
        </h2>
        <button
          type="button"
          onClick={testSmtp}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#143322] text-xs font-bold text-[#143322] hover:bg-[#143322] hover:text-white transition-colors"
        >
          <MailCheck className="w-4 h-4" />
          Test Nodemailer SMTP
        </button>
      </div>

      {smtpResult && (
        <div className={`p-3.5 rounded-xl text-xs font-semibold ${smtpResult.ok ? "bg-[#E7F5EE] text-[#143322]" : "bg-[#FFF4E5] text-[#7A5311]"}`}>
          {smtpResult.message}
        </div>
      )}
      {msg && <div className="p-3 rounded-xl bg-[#E7F5EE] text-[#143322] text-xs font-semibold">{msg}</div>}

      <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          ["site_name", "Brand Name"],
          ["tagline", "Tagline"],
          ["announcement_text", "Top Announcement Bar Text"],
          ["free_shipping_threshold", "Free Shipping Threshold (₹)"],
          ["shipping_fee_inr", "Standard Shipping Fee (₹)"],
          ["contact_email", "Contact Email"],
          ["contact_phone", "Contact Phone"],
          ["default_meta_title", "Default SEO Title"],
          ["default_meta_description", "Default SEO Description"],
          ["default_meta_keywords", "Default SEO Keywords"],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs font-bold text-[#5A665E] mb-1">{label}</label>
            <input
              value={settings[key] || ""}
              onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="p-6 space-y-4">
          <h3 className="font-serif-display text-xl font-bold text-[#143322]">Per-Route Dynamic SEO Overrides</h3>
          {seoPager.pagedItems.map((sp) => {
            const idx = seoPages.findIndex((x) => x.route_path === sp.route_path);
            return (
              <div key={sp.route_path} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pb-3 border-b border-[#F2ECE0]">
                <input value={sp.route_path} disabled className="px-3 py-2 rounded-xl bg-[#FAF7F0] text-xs font-bold" />
                <input
                  value={sp.page_title || ""}
                  onChange={(e) => {
                    const next = [...seoPages];
                    next[idx] = { ...sp, page_title: e.target.value };
                    setSeoPages(next);
                  }}
                  placeholder="Page Title"
                  className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-xs"
                />
                <input
                  value={sp.meta_description || ""}
                  onChange={(e) => {
                    const next = [...seoPages];
                    next[idx] = { ...sp, meta_description: e.target.value };
                    setSeoPages(next);
                  }}
                  placeholder="Meta Description"
                  className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-xs"
                />
                <input
                  value={sp.meta_keywords || ""}
                  onChange={(e) => {
                    const next = [...seoPages];
                    next[idx] = { ...sp, meta_keywords: e.target.value };
                    setSeoPages(next);
                  }}
                  placeholder="Keywords"
                  className="px-3 py-2 rounded-xl border border-[#E4DCCB] text-xs"
                />
              </div>
            );
          })}
        </div>
        <AdminPagination
          page={seoPager.page}
          totalPages={seoPager.totalPages}
          totalItems={seoPager.totalItems}
          pageSize={seoPager.pageSize}
          onPageChange={seoPager.setPage}
          onPageSizeChange={seoPager.setPageSize}
        />
      </div>

      <button type="submit" className="px-7 py-3 rounded-full btn-primary text-sm font-bold">
        Save All Settings &amp; SEO
      </button>
    </form>
  );
}
