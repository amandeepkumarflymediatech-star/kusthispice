"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { swalError, swalToast } from "@/lib/swal";

const HOME_SETTING_KEYS = [
  "home_discover_enabled",
  "home_discover_title",
  "home_discover_default_tab_label",
  "home_discover_default_filter",
  "home_discover_limit",
  "home_discover_cta_label",
  "home_promo_enabled",
  "home_promo_layout",
  "home_showcase_heading",
  "home_recipes_heading",
] as const;

export function AdminHomepageTab() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();
        if (!cancelled) {
          setSettings(data.settings || {});
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveHomepageControls(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      for (const key of HOME_SETTING_KEYS) {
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
        await swalError("Failed to save homepage controls");
        return;
      }
      await swalToast("Homepage controls saved to MySQL");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Homepage &ldquo;Discover Your Next Favourite&rdquo; Controls
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Customize storefront homepage headings, featured discovery tabs, product limits, and section visibility.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Preview Homepage
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading homepage settings...
        </div>
      ) : (
        <form onSubmit={saveHomepageControls} className="space-y-6">
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEEEE] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#111111] text-[#E3B967] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                    Discover Your Next Favourite Section
                  </h3>
                  <p className="text-xs text-[#666666]">
                    Controls the product showcase strip and default tab filter on the homepage.
                  </p>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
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
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Section Heading
                </label>
                <input
                  value={settings.home_discover_title || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, home_discover_title: e.target.value })
                  }
                  placeholder="Discover Your Next Favourite"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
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
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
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
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
                >
                  <option value="bestseller">Bestsellers Only</option>
                  <option value="featured">Featured Only</option>
                  <option value="all">All Active Products</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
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
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  View All Button Text
                </label>
                <input
                  value={settings.home_discover_cta_label || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, home_discover_cta_label: e.target.value })
                  }
                  placeholder="View All"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Showcase Banner Heading
                </label>
                <input
                  value={settings.home_showcase_heading || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, home_showcase_heading: e.target.value })
                  }
                  placeholder="Grind, Roast, Savour"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Recipe Blog Section Heading
                </label>
                <input
                  value={settings.home_recipes_heading || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, home_recipes_heading: e.target.value })
                  }
                  placeholder="Cook with Kusthi"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEEEE] pb-3">
              <div>
                <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                  Mid-Page Discount &amp; Promo Banner Section
                </h3>
                <p className="text-xs text-[#666666]">
                  Controls the container showcase/discount banner section in the middle of the homepage.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                <input
                  type="checkbox"
                  checked={(settings.home_promo_enabled ?? "true") !== "false"}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      home_promo_enabled: e.target.checked ? "true" : "false",
                    })
                  }
                />
                Show Mid-Page Banner Section
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-[#666666] mb-1">
                  Promo Banner Display Layout
                </label>
                <select
                  value={settings.home_promo_layout || "slider"}
                  onChange={(e) =>
                    setSettings({ ...settings, home_promo_layout: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
                >
                  <option value="slider">Full-Width Slider / Carousel (Best for Discount Banners)</option>
                  <option value="grid">Multi-Panel Grid (Up to 3 Side-by-Side Banners)</option>
                </select>
              </div>

              <div className="flex items-center justify-start sm:justify-end">
                <Link
                  href="/admin/banners/new?placement=promo"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
                >
                  + Add Discount / Promo Banner
                </Link>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAFAFA] border border-[#EEEEEE] px-4 py-3 text-xs text-[#555555]">
              <strong className="text-[#111111]">Recommended Banner Size ({(settings.home_promo_layout || "slider") === "grid" ? "Grid Mode" : "Slider Mode"}):</strong>{" "}
              {(settings.home_promo_layout || "slider") === "grid"
                ? "Full-Bleed Image 1280 × 720 px (16:9) · Editorial Card Image 600 × 600 px (1:1)."
                : "Full-Bleed Image 1284 × 370 px or 2568 × 740 px retina (max height 420 px) · Editorial Card Image 600 × 480 px (4:3.2)."}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-7 py-3 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Homepage Controls"}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/banners"
          className="bg-white rounded-2xl border border-[#E5E5E5] p-5 hover:border-[#111111] transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <div className="text-xs font-bold uppercase text-[#666666]">Hero Slides</div>
            <div className="font-serif-display text-lg font-bold text-[#111111] mt-0.5">
              Manage Homepage Hero Banners
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" />
        </Link>
        <Link
          href="/admin/products"
          className="bg-white rounded-2xl border border-[#E5E5E5] p-5 hover:border-[#111111] transition-colors flex items-center justify-between gap-4"
        >
          <div>
            <div className="text-xs font-bold uppercase text-[#666666]">Curated Spices</div>
            <div className="font-serif-display text-lg font-bold text-[#111111] mt-0.5">
              Configure Bestseller &amp; Featured Flags
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" />
        </Link>
      </div>
    </div>
  );
}
