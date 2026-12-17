"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Code2, Edit3, Globe, Plus, Trash2, Upload } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";

interface SeoPage {
  route_path: string;
  page_title: string;
  meta_description: string;
  meta_keywords: string;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
}

const GLOBAL_SEO_KEYS = [
  "default_meta_title",
  "default_meta_description",
  "default_meta_keywords",
  "default_og_image",
  "global_head_scripts",
  "global_footer_scripts",
] as const;

export function AdminSeoTab() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [seoPages, setSeoPages] = useState<SeoPage[]>([]);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [saving, setSaving] = useState(false);
  const seoPager = usePagination(seoPages, 8);

  async function load() {
    const res = await fetch("/api/admin/settings");
    const data = await res.json();
    setSettings(data.settings || {});
    setSeoPages(data.seoPages || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function uploadDefaultOg(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload OG image.");
        return;
      }
      if (data.url) {
        setSettings((prev) => ({ ...prev, default_og_image: data.url }));
        await swalToast("Default OG image uploaded");
      }
    } finally {
      setUploadingOg(false);
      e.target.value = "";
    }
  }

  async function saveGlobalSeo(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      for (const key of GLOBAL_SEO_KEYS) {
        if (settings[key] !== undefined) {
          payload[key] = settings[key];
        }
      }
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: payload }),
      });
      if (!res.ok) {
        await swalError("Failed to save global SEO defaults");
        return;
      }
      await swalToast("Global SEO & Header/Footer scripts saved");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSeoRoute(routePath: string) {
    const confirmed = await swalConfirmDelete(`Delete SEO override for "${routePath}"?`);
    if (!confirmed) return;
    const res = await fetch(
      `/api/admin/settings?route_path=${encodeURIComponent(routePath)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      await swalError("Delete failed");
      return;
    }
    await swalToast("SEO route deleted");
    await load();
  }

  return (
    <div className="space-y-10">
      {/* Default Global SEO & Open Graph Fallback */}
      <form onSubmit={saveGlobalSeo} className="space-y-5">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Default Global SEO &amp; Open Graph Fallback
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Default search title, meta description, keywords, and social share image when a route has no custom override.
          </p>
        </div>

        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="border-b border-[#EEEEEE] pb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#8A5C2E]" />
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              Global Search Metadata
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
                <label>Default SEO Title</label>
                <span className="font-normal text-[#888888]">
                  {(settings.default_meta_title || "").length}/60 recommended
                </span>
              </div>
              <input
                value={settings.default_meta_title || ""}
                onChange={(e) =>
                  setSettings({ ...settings, default_meta_title: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Default SEO Keywords
              </label>
              <input
                value={settings.default_meta_keywords || ""}
                onChange={(e) =>
                  setSettings({ ...settings, default_meta_keywords: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
              <label>Default SEO Description</label>
              <span className="font-normal text-[#888888]">
                {(settings.default_meta_description || "").length}/160 recommended
              </span>
            </div>
            <textarea
              rows={2}
              value={settings.default_meta_description || ""}
              onChange={(e) =>
                setSettings({ ...settings, default_meta_description: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5]">
            <div className="sm:col-span-3">
              <div className="aspect-[16/9] rounded-lg bg-white border border-[#E5E5E5] overflow-hidden flex items-center justify-center">
                <img
                  src={settings.default_og_image || "/images/products/turmeric-powder.jpg"}
                  alt="Default OG preview"
                  className="w-full h-full object-contain p-1"
                />
              </div>
            </div>
            <div className="sm:col-span-9 space-y-2">
              <label className="block text-xs font-bold text-[#666666]">
                Default Open Graph Social Image URL (1200 × 630 recommended)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  placeholder="/images/products/turmeric-powder.jpg"
                  value={settings.default_og_image || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, default_og_image: e.target.value })
                  }
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E5E5] bg-white text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#111111] bg-white text-xs font-bold text-[#111111] cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingOg ? "Uploading..." : "Upload OG Image"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingOg}
                    onChange={uploadDefaultOg}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Global Header & Footer Scripts */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="border-b border-[#EEEEEE] pb-3 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#8A5C2E]" />
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Global Header &amp; Footer Scripts
              </h3>
              <p className="text-xs text-[#666666]">
                Inject Google Analytics (GA4), Google Tag Manager, Google Search Console verification <code>&lt;meta&gt;</code>, Meta Pixel, or chat scripts globally into SSR View Source.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Global Header Script (Rendered inside <code>&lt;head&gt;</code>)
              </label>
              <textarea
                rows={5}
                spellCheck={false}
                placeholder={'<!-- Example: Google Analytics / Search Console -->\n<meta name="google-site-verification" content="your-verification-code" />\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>'}
                value={settings.global_head_scripts || ""}
                onChange={(e) =>
                  setSettings({ ...settings, global_head_scripts: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-xs font-mono leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Global Footer Script (Rendered right before <code>&lt;/body&gt;</code>)
              </label>
              <textarea
                rows={5}
                spellCheck={false}
                placeholder={'<!-- Example: Chat Widget / Conversion Pixel -->\n<script>\n  // Runs across all pages before closing body tag\n</script>'}
                value={settings.global_footer_scripts || ""}
                onChange={(e) =>
                  setSettings({ ...settings, global_footer_scripts: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-xs font-mono leading-relaxed"
              />
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Global SEO & Header/Footer Scripts"}
        </button>
      </form>

      {/* Per-Route Dynamic SEO Overrides Listing */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
              Per-Route Dynamic SEO Overrides ({seoPages.length})
            </h2>
            <p className="text-xs text-[#666666]">
              Override meta title, description, keywords, and social image for any specific storefront URL.
            </p>
          </div>
          <Link
            href="/admin/seo/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" /> Add SEO Route
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="p-3.5">Route</th>
                  <th className="p-3.5">SEO Title</th>
                  <th className="p-3.5">Meta Description &amp; Keywords</th>
                  <th className="p-3.5">OG Tags</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEE]">
                {seoPager.pagedItems.map((sp) => (
                  <tr key={sp.route_path} className="hover:bg-[#FAFAFA]/60">
                    <td className="p-3.5 font-bold text-xs text-[#111111] whitespace-nowrap">
                      {sp.route_path}
                    </td>
                    <td className="p-3.5 text-xs text-[#111111] max-w-xs truncate">
                      {sp.page_title}
                    </td>
                    <td className="p-3.5 text-xs text-[#666666] max-w-sm">
                      <div className="truncate">{sp.meta_description || "—"}</div>
                      {sp.meta_keywords && (
                        <div className="text-[11px] text-[#888888] truncate mt-0.5">
                          Keywords: {sp.meta_keywords}
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 text-xs">
                      {sp.og_image || sp.og_title || sp.og_description ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#E7F5EE] text-[#111111] font-semibold text-[11px]">
                          Custom OG
                        </span>
                      ) : (
                        <span className="text-[#888888]">Default</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <Link
                        href={`/admin/seo/edit?route=${encodeURIComponent(sp.route_path)}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteSeoRoute(sp.route_path)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {seoPages.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                      No SEO route overrides configured.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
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
      </section>
    </div>
  );
}
