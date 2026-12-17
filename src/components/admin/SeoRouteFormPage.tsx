"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Globe, Upload } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";

interface SeoPage {
  route_path: string;
  page_title: string;
  meta_description: string;
  meta_keywords: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;
}

const ROUTE_PRESETS = [
  "/",
  "/collections/products",
  "/shop",
  "/about",
  "/contact",
  "/blog",
  "/track-order",
];

export function SeoRouteFormPage({ routePath }: { routePath?: string }) {
  const router = useRouter();
  const isNew = !routePath;
  const [form, setForm] = useState<SeoPage>({
    route_path: routePath || "",
    page_title: "",
    meta_description: "",
    meta_keywords: "",
    og_title: "",
    og_description: "",
    og_image: "",
  });
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function loadRoute() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();
        const seoPages: SeoPage[] = data.seoPages || [];
        const match = seoPages.find((sp) => sp.route_path === routePath);
        if (cancelled) return;
        if (!match) {
          setNotFound(true);
          return;
        }
        setForm({
          route_path: match.route_path,
          page_title: match.page_title || "",
          meta_description: match.meta_description || "",
          meta_keywords: match.meta_keywords || "",
          og_title: match.og_title || "",
          og_description: match.og_description || "",
          og_image: match.og_image || "",
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadRoute();
    return () => {
      cancelled = true;
    };
  }, [isNew, routePath]);

  async function handleUploadOg(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload image.");
        return;
      }
      if (data.url) {
        setForm({ ...form, og_image: data.url });
        await swalToast("OG image uploaded");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seoPage: form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await swalError("Failed to save SEO route", data.error);
        return;
      }
      await swalToast(isNew ? "SEO route added" : "SEO route updated");
      router.push("/admin/seo");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/seo"
          backLabel="Back to SEO"
          title="Edit SEO Route"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading SEO configuration...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/seo"
          backLabel="Back to SEO"
          title="SEO Route Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">
            No SEO override was found for <code>{routePath}</code>.
          </p>
          <Link
            href="/admin/seo"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to SEO
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/seo"
        backLabel="Back to SEO"
        title={isNew ? "Add SEO Route Override" : `Edit SEO: ${form.route_path}`}
        subtitle="Set dynamic meta titles, descriptions, keywords, and Open Graph image per route."
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Route & Basic Meta */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#8A5C2E]" />
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                1. Route Target &amp; Meta Tags
              </h3>
              <p className="text-xs text-[#666666]">
                Choose a storefront route path and configure title, description, and keywords.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#666666]">
              Route Path *
            </label>
            <input
              required
              disabled={!isNew}
              placeholder="/collections/products"
              value={form.route_path}
              onChange={(e) => setForm({ ...form, route_path: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm disabled:bg-[#FAFAFA]"
            />
            {isNew && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ROUTE_PRESETS.map((route) => (
                  <button
                    key={route}
                    type="button"
                    onClick={() => setForm({ ...form, route_path: route })}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      form.route_path === route
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#FAFAFA] text-[#666666] border-[#E5E5E5] hover:border-[#111111]"
                    }`}
                  >
                    {route}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
              <label>Page Title *</label>
              <span className="font-normal text-[#888888]">
                {(form.page_title || "").length}/60 recommended
              </span>
            </div>
            <input
              required
              placeholder="e.g. Shop All Pure Indian Spices | Kusthi Spice"
              value={form.page_title}
              onChange={(e) => setForm({ ...form, page_title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
              <label>Meta Description</label>
              <span className="font-normal text-[#888888]">
                {(form.meta_description || "").length}/160 recommended
              </span>
            </div>
            <textarea
              rows={3}
              placeholder="Compelling search summary describing what customers find on this page..."
              value={form.meta_description}
              onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Meta Keywords (comma-separated)
            </label>
            <input
              placeholder="kusthi spice, pure turmeric powder, cold-ground masalas..."
              value={form.meta_keywords}
              onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </section>

        {/* Open Graph Social Share & Preview */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3">
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              2. Social Open Graph (OG) &amp; Search Preview
            </h3>
            <p className="text-xs text-[#666666]">
              Controls <code>og:title</code>, <code>og:description</code>, <code>og:image</code>, and Twitter card tags inside <code>&lt;head&gt;</code>.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
                <label>OG Title</label>
                <span className="font-normal text-[#888888]">
                  {(form.og_title || "").length}/65 recommended
                </span>
              </div>
              <input
                placeholder="Defaults to Page Title if left blank"
                value={form.og_title || ""}
                onChange={(e) => setForm({ ...form, og_title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
                <label>OG Description</label>
                <span className="font-normal text-[#888888]">
                  {(form.og_description || "").length}/160 recommended
                </span>
              </div>
              <textarea
                rows={2}
                placeholder="Defaults to Meta Description if left blank"
                value={form.og_description || ""}
                onChange={(e) => setForm({ ...form, og_description: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5]">
            <div className="sm:col-span-3">
              <div className="aspect-[16/9] rounded-lg bg-white border border-[#E5E5E5] overflow-hidden flex items-center justify-center">
                <img
                  src={form.og_image || "/images/products/turmeric-powder.jpg"}
                  alt="OG preview"
                  className="w-full h-full object-contain p-1"
                />
              </div>
            </div>
            <div className="sm:col-span-9 space-y-2">
              <label className="block text-xs font-bold text-[#666666]">
                OG Image URL (optional, 1200 × 630 recommended)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  placeholder="/images/products/turmeric-powder.jpg"
                  value={form.og_image || ""}
                  onChange={(e) => setForm({ ...form, og_image: e.target.value })}
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E5E5] bg-white text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#111111] bg-white text-xs font-bold text-[#111111] cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload OG Image"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleUploadOg}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#EEEEEE] bg-[#FAFAFA] p-4 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                Google Search Snippet Preview
              </div>
              <div className="text-sm font-semibold text-[#1A0DAB] line-clamp-1">
                {form.page_title || "Kusthi Spice | Pure Handpicked Indian Spices"}
              </div>
              <div className="text-xs text-[#006621]">
                kusthispice.com{form.route_path || "/"}
              </div>
              <div className="text-xs text-[#545454] line-clamp-2">
                {form.meta_description ||
                  "Handpicked, sun-dried, ISO 22000 & HACCP certified pure Indian spices with zero fillers."}
              </div>
            </div>

            <div className="rounded-xl border border-[#EEEEEE] bg-[#FAFAFA] p-4 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                Social Share (OG) Preview
              </div>
              <div className="text-sm font-semibold text-[#111111] line-clamp-1">
                {form.og_title ||
                  form.page_title ||
                  "Kusthi Spice | Pure Handpicked Indian Spices"}
              </div>
              <div className="text-xs text-[#666666] line-clamp-2">
                {form.og_description ||
                  form.meta_description ||
                  "Handpicked, sun-dried, ISO 22000 & HACCP certified pure Indian spices with zero fillers."}
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Create SEO Route" : "Update SEO Route"}
          </button>
          <Link
            href="/admin/seo"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
