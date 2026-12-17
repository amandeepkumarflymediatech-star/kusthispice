"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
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
    <footer className="bg-black text-white">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
        {/* Column 1: Collections */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
            All Products
          </h4>
          <ul className="space-y-2 text-xs text-[#CCCCCC]">
            <li>
              <Link href="/collections/products" className="hover:text-white transition-colors">
                Shop All Spices
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/collections/${c.slug}`}
                  className="hover:text-white transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 2: Explore */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
            Discover
          </h4>
          <ul className="space-y-2 text-xs text-[#CCCCCC]">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white transition-colors">
                Kusthi Recipes
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white transition-colors">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Bulk &amp; Gifting
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Info & Orders */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
            Customer Care
          </h4>
          <ul className="space-y-2 text-xs text-[#CCCCCC]">
            <li>
              <Link href="/account" className="hover:text-white transition-colors">
                My Orders &amp; Account
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                Purity &amp; Lab Testing
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Shipping &amp; Returns
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Support Desk
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: Newsletter Box */}
        <div className="sm:col-span-2 lg:col-span-4 space-y-3">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
            Get Special Discounts &amp; Exclusive Offers In Your Inbox
          </h4>
          <p className="text-xs text-[#A3A3A3] leading-relaxed">
            Sign up to receive exclusive deals, seasonal recipes, and fresh batch updates. Use code <strong className="text-white">KUSTHI10</strong> for 10% off.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#181818] border border-[#333333] text-white placeholder:text-[#777777] text-xs outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="min-h-[42px] px-6 py-2 rounded-full bg-white hover:bg-[#EAEAEA] text-black font-bold text-[11px] uppercase tracking-wider whitespace-nowrap disabled:opacity-60 transition-colors"
            >
              {loading ? "Joining..." : "Subscribe"}
            </button>
          </form>
          {status && (
            <p
              className={`inline-flex items-center gap-1.5 text-xs ${
                status.type === "ok" ? "text-[#86EFAC]" : "text-[#FCA5A5]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {status.msg}
            </p>
          )}
        </div>

        {/* Column 5: Company & Contact */}
        <div className="sm:col-span-2 lg:col-span-2 space-y-2.5 text-xs text-[#CCCCCC]">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-white">
            {settings.site_name}
          </h4>
          <p className="text-[11px] text-[#A3A3A3] leading-relaxed">
            {settings.contact_address}
          </p>
          <div className="pt-1 space-y-1">
            <div>
              <a
                href={`mailto:${settings.contact_email}`}
                className="hover:text-white transition-colors break-all"
              >
                {settings.contact_email}
              </a>
            </div>
            <div>
              <a
                href={`tel:${settings.contact_phone}`}
                className="hover:text-white transition-colors"
              >
                {settings.contact_phone}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E1E1E]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#888888]">
          <span>
            © {new Date().getFullYear()} {settings.site_name}. All rights reserved.
          </span>
          <span>FSSAI Certified · ISO 22000 &amp; HACCP</span>
        </div>
      </div>
    </footer>
  );
}
