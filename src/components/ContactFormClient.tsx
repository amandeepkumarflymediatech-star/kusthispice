"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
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
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E5E5] rounded-2xl bg-white overflow-hidden">
      {/* Left Ruled Directory */}
      <div className="lg:col-span-5 bg-[#FAFAFA] border-b lg:border-b-0 lg:border-r border-[#E5E5E5] p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E]">
              Direct Channels
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
              Spice Care &amp; Export Desk
            </h2>
            <p className="text-xs sm:text-sm text-[#555555] mt-1.5 leading-relaxed">
              Every inquiry creates a tracked ticket in our care desk and sends an automatic email confirmation.
            </p>
          </div>

          <div className="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5] text-xs sm:text-sm">
            <div className="py-3.5 flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Email Support</div>
                <div className="text-[#555555]">{settings.contact_email}</div>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Phone &amp; Quality Helpline</div>
                <div className="text-[#555555]">{settings.contact_phone}</div>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Operating Hours</div>
                <div className="text-[#555555]">Monday – Saturday · 9:30 AM – 6:30 PM IST</div>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Packed &amp; Exported By (India)</div>
                <div className="text-[#555555] leading-relaxed">
                  Venkat Trading Company, Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045
                </div>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Globe2 className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#111111]">Australia Distribution Hub</div>
                <div className="text-[#555555] leading-relaxed">
                  Shan And Venus Industries, 6/367-399 Princess Hwy, Noble Park, 3174 Melbourne
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-[#666666]">Looking for an existing order?</span>
          <Link
            href="/track-order"
            className="inline-flex items-center gap-1 font-bold text-[#111111] hover:text-[#8A5C2E]"
          >
            Track Order <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Right Inquiry Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 p-6 sm:p-8 space-y-5"
      >
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111]">
            {heading}
          </h2>
          <p className="text-xs sm:text-sm text-[#666666] mt-1">
            Pick a department topic or enter your custom subject below.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setForm((f) => ({ ...f, subject: topic }))}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors ${
                form.subject === topic
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-[#FAFAFA] text-[#444444] border-[#E5E5E5] hover:border-[#111111]"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="Your full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
              Phone (Optional)
            </label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
              Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bulk Spice Supply"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
            Message *
          </label>
          <textarea
            required
            rows={5}
            placeholder="Share your order number, required spice quantities, or questions..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#111111] hover:bg-[#000000] text-white font-bold text-sm disabled:opacity-60 transition-colors"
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
