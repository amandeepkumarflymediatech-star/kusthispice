"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { Category, SiteSettingsMap } from "@/lib/types";

export function StoreFooter({
  settings,
  categories,
}: {
  settings: SiteSettingsMap;
  categories: Category[];
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "Could not subscribe." });
      } else {
        setStatus({ type: "ok", msg: data.message });
        setEmail("");
      }
    } catch {
      setStatus({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="bg-[#17382A] text-[#FFF9EC] border-t border-[#D9B56C]/30">
      {/* Newsletter Ribbon */}
      <div className="bg-[#E9DFC9] border-b border-[#D4C5A6] text-[#17382A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center lg:text-left">
            <div className="text-[10px] uppercase tracking-[0.24em] text-[#8A5C2E] font-bold">
              Newsletter
            </div>
            <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold mt-1 text-[#17382A]">
              Get 10% Off Your First Spice Order
            </h3>
            <p className="text-sm text-[#5D594D] mt-1">
              Seasonal single-origin harvest alerts, kitchen recipes, and early bundle access.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full max-w-md flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-4 py-3 rounded-lg bg-[#FCFAF5] border border-[#D4C5A6] text-[#17382A] text-sm outline-none focus:border-[#8A5C2E]"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-lg bg-[#17382A] hover:bg-[#28543E] text-white font-semibold text-sm whitespace-nowrap disabled:opacity-60 transition-colors"
            >
              {loading ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
        {status && (
          <div className="max-w-7xl mx-auto px-4 pb-4 text-center lg:text-right text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${
                status.type === "ok"
                  ? "bg-[#E7F5EE] text-[#143322]"
                  : "bg-[#FCECE7] text-[#A82412]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {status.msg}
            </span>
          </div>
        )}
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/kusthi-logo.png"
              alt="Kusthi Spice"
              className="w-11 h-11 object-contain"
            />
            <div>
              <div className="font-serif-display text-xl font-semibold text-[#F4D99B]">
                {settings.site_name}
              </div>
              <div className="text-xs text-[#D5D9CA]">{settings.tagline}</div>
            </div>
          </div>
          <p className="text-sm text-[#D5D9CA] leading-relaxed">
            Small-batch, cold-ground single-origin spices and heirloom Indian blends crafted with zero fillers, zero synthetic colors, and total farm-to-kitchen traceability.
          </p>
          <div className="inline-flex items-center gap-2 text-xs text-[#F4D99B] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            FSSAI Certified · Lab-Tested Purity
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4D99B] mb-4">
            Shop Collections
          </h4>
          <ul className="space-y-2.5 text-sm text-[#D5D9CA]">
            <li>
              <Link href="/shop" className="hover:text-[#F4D99B] transition-colors">
                All Spices &amp; Seasonings
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/collections/${c.slug}`}
                  className="hover:text-[#F4D99B] transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4D99B] mb-4">
            Explore &amp; Care
          </h4>
          <ul className="space-y-2.5 text-sm text-[#D5D9CA]">
            <li>
              <Link href="/blog" className="hover:text-[#F4D99B] transition-colors">
                Spice Journal &amp; Recipes
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#F4D99B] transition-colors">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-[#F4D99B] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#F4D99B] transition-colors">
                Bulk &amp; Gifting Inquiries
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#F4D99B] transition-colors">
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm text-[#D5D9CA]">
          <h4 className="text-xs font-bold uppercase tracking-[0.18em] text-[#F4D99B] mb-4">
            Get in Touch
          </h4>
          <div className="flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-[#E3B967] mt-0.5 shrink-0" />
            <span>{settings.contact_email}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone className="w-4 h-4 text-[#E3B967] mt-0.5 shrink-0" />
            <span>{settings.contact_phone}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#E3B967] mt-0.5 shrink-0" />
            <span>{settings.contact_address}</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 py-5 px-4 text-center text-xs text-[#B8C7B3]">
        © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
      </div>
    </footer>
  );
}
