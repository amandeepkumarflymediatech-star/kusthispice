"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import type { SiteSettingsMap } from "@/lib/types";

const QUICK_TOPICS = [
  "Order & Tracking Support",
  "Wholesale & Restaurant Supply",
  "Corporate & Festive Gift Boxes",
  "Export & Retail Distribution",
];

export function ContactFormClient({
  settings,
  initialSubject = "",
  heading = "Send Us a Message",
}: {
  settings: SiteSettingsMap;
  initialSubject?: string;
  heading?: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: initialSubject,
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, msg: data.error || "Failed to send message." });
      } else {
        setFeedback({ ok: true, msg: data.message });
        setForm({ name: "", email: "", phone: "", subject: initialSubject, message: "" });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Detailed Contact Directory */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-[#FAFAFA] border border-[#E5E5E5] text-[#111111] rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#17382A]">
              Spice Care &amp; Export Desk
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] mt-1 leading-relaxed">
              Every inquiry logs directly in our care portal and triggers an instant email confirmation.
            </p>
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Customer Care Email</div>
                <div className="text-[#555555]">{settings.contact_email}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Phone / Quality Helpline</div>
                <div className="text-[#555555]">{settings.contact_phone}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Desk Hours</div>
                <div className="text-[#555555]">Monday – Saturday · 9:30 AM – 6:30 PM IST</div>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-2 border-t border-[#E5E5E5]">
              <MapPin className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Packed &amp; Exported By (India)</div>
                <div className="text-[#555555] leading-relaxed">
                  Venkat Trading Company — Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe2 className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">
                  Imported &amp; Distributed in Australia
                </div>
                <div className="text-[#555555] leading-relaxed">
                  Shan And Venus Industries — 6/367-399 Princess Hwy, Noble Park, 3174 Melbourne, Australia
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs">
            <span className="text-[#666666]">Already placed an order?</span>
            <Link
              href="/track-order"
              className="font-bold text-[#17382A] hover:underline"
            >
              Track Your Order →
            </Link>
          </div>
        </div>
      </div>

      {/* Right: Structured Contact Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-7 space-y-4"
      >
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#17382A]">
            {heading}
          </h2>
          <p className="text-xs text-[#666666] mt-0.5">
            Select a topic below or write your custom inquiry directly.
          </p>
        </div>

        {/* Topic Quick Pills */}
        <div className="flex flex-wrap gap-2">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setForm((f) => ({ ...f, subject: topic }))}
              className={`px-3 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                form.subject === topic
                  ? "bg-[#17382A] text-white border-[#17382A]"
                  : "bg-[#FAFAFA] text-[#444444] border-[#E5E5E5] hover:border-[#17382A]"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-[#555555] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#17382A]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#555555] mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#17382A]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-[#555555] mb-1">
              Phone Number (Optional)
            </label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#17382A]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#555555] mb-1">
              Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bulk Spice Supply Inquiry"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#17382A]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[#555555] mb-1">
            Message *
          </label>
          <textarea
            required
            rows={4}
            placeholder="Share your order number, spice quantities, or question..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#17382A]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#17382A] hover:bg-[#28543E] text-white font-semibold text-sm disabled:opacity-60 transition-colors"
        >
          <Send className="w-4 h-4 text-[#E3B967]" />
          {loading ? "Sending..." : "Send Inquiry"}
        </button>

        {feedback && (
          <div
            className={`p-3.5 rounded-lg text-sm flex items-center gap-2 ${
              feedback.ok
                ? "bg-[#E7F5EE] text-[#143322]"
                : "bg-[#FCECE7] text-[#A82412]"
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {feedback.msg}
          </div>
        )}
      </form>
    </div>
  );
}
