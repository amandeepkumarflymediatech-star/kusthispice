"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import type { SiteSettingsMap } from "@/lib/types";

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111] rounded-2xl p-8 space-y-6">
        <h2 className="font-serif-display text-3xl font-bold text-[#111111]">
          Spice Care Desk
        </h2>
        <p className="text-sm text-[#555555] leading-relaxed">
          Every inquiry is logged in our care system and triggers an instant email confirmation via Nodemailer.
        </p>

        <div className="space-y-4 text-sm pt-2">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#111111] shrink-0" />
            <div>
              <div className="font-semibold">Email</div>
              <div className="text-[#555555]">{settings.contact_email}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#111111] shrink-0" />
            <div>
              <div className="font-semibold">Phone</div>
              <div className="text-[#555555]">{settings.contact_phone}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#111111] shrink-0" />
            <div>
              <div className="font-semibold">Roastery &amp; Sourcing Hub</div>
              <div className="text-[#555555]">{settings.contact_address}</div>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4"
      >
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          {heading}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
          <input
            type="email"
            required
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Phone Number (Optional)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
          <input
            type="text"
            required
            placeholder="Subject (e.g. Corporate Gift Boxes) *"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
        </div>

        <textarea
          required
          rows={5}
          placeholder="How can we help your kitchen? *"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
        />

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#111111] hover:bg-black text-white font-semibold text-sm disabled:opacity-60 transition-colors"
        >
          <Send className="w-4 h-4" />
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
