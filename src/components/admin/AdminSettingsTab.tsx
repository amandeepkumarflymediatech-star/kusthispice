"use client";

import React, { useEffect, useState } from "react";
import { Edit3, MailCheck, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalSuccess, swalToast } from "@/lib/swal";

interface SeoPage {
  route_path: string;
  page_title: string;
  meta_description: string;
  meta_keywords: string;
}

export function AdminSettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [seoPages, setSeoPages] = useState<SeoPage[]>([]);
  const [seoForm, setSeoForm] = useState<(SeoPage & { isNew: boolean }) | null>(null);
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

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    if (!res.ok) {
      await swalError("Failed to save settings");
      return;
    }
    await swalToast("Site settings saved to MySQL");
  }

  async function saveSeoRoute(e: React.FormEvent) {
    e.preventDefault();
    if (!seoForm) return;
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seoPage: seoForm }),
    });
    if (!res.ok) {
      await swalError("Failed to save SEO route");
      return;
    }
    const isNew = seoForm.isNew;
    setSeoForm(null);
    await swalToast(isNew ? "SEO route added" : "SEO route updated");
    await load();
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

  async function testSmtp() {
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "test_smtp" }),
    });
    const result = await res.json();
    if (result.ok) {
      await swalSuccess("SMTP Connected", result.message);
    } else {
      await swalError("SMTP Test Result", result.message || "Check SMTP credentials.");
    }
  }

  return (
    <div className="space-y-10">
      {/* General Settings */}
      <form onSubmit={saveSettings} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Site, Shipping &amp; Nodemailer Settings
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

        <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2ECE0] pb-3">
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[#143322]">
                Homepage &ldquo;Discover Your Next Favourite&rdquo; Controls
              </h3>
              <p className="text-xs text-[#5A665E]">
                Customize the discovery section heading, default tab filter, product limit, and visibility.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-[#143322]">
              <input
                type="checkbox"
                checked={(settings.home_discover_enabled ?? "true") !== "false"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    home_discover_enabled: e.target.checked ? "true" : "false",
                  })
                }
              />
              Show Section on Homepage
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                Section Heading
              </label>
              <input
                value={settings.home_discover_title || ""}
                onChange={(e) =>
                  setSettings({ ...settings, home_discover_title: e.target.value })
                }
                placeholder="Discover Your Next Favourite"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                First Tab Label
              </label>
              <input
                value={settings.home_discover_default_tab_label || ""}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    home_discover_default_tab_label: e.target.value,
                  })
                }
                placeholder="Bestsellers"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                First Tab Product Source
              </label>
              <select
                value={settings.home_discover_default_filter || "bestseller"}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    home_discover_default_filter: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm bg-white"
              >
                <option value="bestseller">Bestsellers Only</option>
                <option value="featured">Featured Only</option>
                <option value="all">All Active Products</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                Products Per Tab
              </label>
              <input
                type="number"
                min={4}
                max={24}
                value={settings.home_discover_limit || "8"}
                onChange={(e) =>
                  setSettings({ ...settings, home_discover_limit: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                View All Button Text
              </label>
              <input
                value={settings.home_discover_cta_label || ""}
                onChange={(e) =>
                  setSettings({ ...settings, home_discover_cta_label: e.target.value })
                }
                placeholder="View All"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                Showcase Banner Heading
              </label>
              <input
                value={settings.home_showcase_heading || ""}
                onChange={(e) =>
                  setSettings({ ...settings, home_showcase_heading: e.target.value })
                }
                placeholder="Grind, Roast, Savour"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A665E] mb-1">
                Recipe Blog Section Heading
              </label>
              <input
                value={settings.home_recipes_heading || ""}
                onChange={(e) =>
                  setSettings({ ...settings, home_recipes_heading: e.target.value })
                }
                placeholder="Cook with Kusthi"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>
          </div>
        </div>

        <button type="submit" className="px-7 py-3 rounded-full btn-primary text-sm font-bold">
          Save General &amp; Homepage Settings
        </button>
      </form>

      {/* Per-Route Dynamic SEO Overrides Listing */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Per-Route Dynamic SEO Overrides ({seoPages.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setSeoForm({
                route_path: "",
                page_title: "",
                meta_description: "",
                meta_keywords: "",
                isNew: true,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add SEO Route
          </button>
        </div>

        {seoForm && (
          <form
            onSubmit={saveSeoRoute}
            className="bg-white rounded-2xl border border-[#D4A24C] p-5 space-y-3"
          >
            <div className="flex justify-between items-center border-b border-[#F2ECE0] pb-2">
              <h3 className="font-serif-display text-lg font-bold text-[#143322]">
                {seoForm.isNew ? "Add SEO Route Override" : `Edit SEO: ${seoForm.route_path}`}
              </h3>
              <button
                type="button"
                onClick={() => setSeoForm(null)}
                className="text-xs text-[#5A665E]"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                required
                disabled={!seoForm.isNew}
                placeholder="Route Path (e.g. /collections/products) *"
                value={seoForm.route_path}
                onChange={(e) => setSeoForm({ ...seoForm, route_path: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm disabled:bg-[#FAF7F0]"
              />
              <input
                required
                placeholder="Page Title *"
                value={seoForm.page_title}
                onChange={(e) => setSeoForm({ ...seoForm, page_title: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                placeholder="Meta Description"
                value={seoForm.meta_description}
                onChange={(e) =>
                  setSeoForm({ ...seoForm, meta_description: e.target.value })
                }
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
              />
              <input
                placeholder="Meta Keywords"
                value={seoForm.meta_keywords}
                onChange={(e) => setSeoForm({ ...seoForm, meta_keywords: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-xs"
              />
            </div>
            <button type="submit" className="px-5 py-2 rounded-full btn-primary text-xs font-bold">
              {seoForm.isNew ? "Create SEO Route" : "Update SEO Route"}
            </button>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                <tr>
                  <th className="p-3.5">Route</th>
                  <th className="p-3.5">SEO Title</th>
                  <th className="p-3.5">Meta Description</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE0]">
                {seoPager.pagedItems.map((sp) => (
                  <tr key={sp.route_path} className="hover:bg-[#FAF7F0]/60">
                    <td className="p-3.5 font-bold text-xs text-[#143322]">{sp.route_path}</td>
                    <td className="p-3.5 text-xs text-[#143322] max-w-xs truncate">
                      {sp.page_title}
                    </td>
                    <td className="p-3.5 text-xs text-[#5A665E] max-w-sm truncate">
                      {sp.meta_description || "—"}
                    </td>
                    <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setSeoForm({
                            route_path: sp.route_path,
                            page_title: sp.page_title || "",
                            meta_description: sp.meta_description || "",
                            meta_keywords: sp.meta_keywords || "",
                            isNew: false,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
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
