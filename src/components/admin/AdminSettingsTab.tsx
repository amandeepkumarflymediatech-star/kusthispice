"use client";

import React, { useEffect, useState } from "react";
import { MailCheck } from "lucide-react";
import { swalError, swalSuccess, swalToast } from "@/lib/swal";

const SITE_SETTING_KEYS = [
  "site_name",
  "tagline",
  "announcement_text",
  "announcement_href",
  "free_shipping_threshold",
  "shipping_fee_inr",
  "contact_email",
  "contact_phone",
  "contact_address",
  "instagram_url",
  "youtube_url",
] as const;

export function AdminSettingsTab() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/settings");
    const data = await res.json();
    setSettings(data.settings || {});
  }

  useEffect(() => {
    load();
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = {};
      for (const key of SITE_SETTING_KEYS) {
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
        await swalError("Failed to save settings");
        return;
      }
      await swalToast("Site & shipping settings saved to MySQL");
    } finally {
      setSaving(false);
    }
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
    <div className="space-y-6">
      <form onSubmit={saveSettings} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
              Site, Shipping &amp; Nodemailer Settings
            </h2>
            <p className="text-xs text-[#666666] mt-0.5">
              Manage brand identity, top announcement bar, shipping rules, contact details, social links, and SMTP health.
            </p>
          </div>
          <button
            type="button"
            onClick={testSmtp}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
          >
            <MailCheck className="w-4 h-4" />
            Test Nodemailer SMTP
          </button>
        </div>

        {/* 1. Brand & Announcement */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="border-b border-[#EEEEEE] pb-3">
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              Brand Identity &amp; Top Announcement Bar
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Brand Name
              </label>
              <input
                value={settings.site_name || ""}
                onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Tagline
              </label>
              <input
                value={settings.tagline || ""}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Top Announcement Bar Text
              </label>
              <input
                value={settings.announcement_text || ""}
                onChange={(e) =>
                  setSettings({ ...settings, announcement_text: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Announcement Bar Redirect Link
              </label>
              <input
                placeholder="/collections/products"
                value={settings.announcement_href || ""}
                onChange={(e) =>
                  setSettings({ ...settings, announcement_href: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>
        </section>

        {/* 2. Shipping, Contact & Social */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="border-b border-[#EEEEEE] pb-3">
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              Shipping, Contact &amp; Social Profiles
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={settings.free_shipping_threshold || ""}
                onChange={(e) =>
                  setSettings({ ...settings, free_shipping_threshold: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Standard Shipping Fee (₹)
              </label>
              <input
                type="number"
                value={settings.shipping_fee_inr || ""}
                onChange={(e) =>
                  setSettings({ ...settings, shipping_fee_inr: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={settings.contact_email || ""}
                onChange={(e) =>
                  setSettings({ ...settings, contact_email: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Contact Phone
              </label>
              <input
                value={settings.contact_phone || ""}
                onChange={(e) =>
                  setSettings({ ...settings, contact_phone: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Factory / Storefront Address
              </label>
              <input
                value={settings.contact_address || ""}
                onChange={(e) =>
                  setSettings({ ...settings, contact_address: e.target.value })
                }
                placeholder="Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045, India"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Instagram URL
              </label>
              <input
                placeholder="https://instagram.com/kusthispice"
                value={settings.instagram_url || ""}
                onChange={(e) =>
                  setSettings({ ...settings, instagram_url: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                YouTube URL
              </label>
              <input
                placeholder="https://youtube.com/@kusthispice"
                value={settings.youtube_url || ""}
                onChange={(e) =>
                  setSettings({ ...settings, youtube_url: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="px-7 py-3 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Site & Shipping Settings"}
        </button>
      </form>
    </div>
  );
}
