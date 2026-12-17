"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";

interface SubscriberRow {
  id: number;
  email: string;
}

export function SubscriberFormPage({ subscriberId }: { subscriberId?: number }) {
  const router = useRouter();
  const isNew = !subscriberId;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function loadSubscriber() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/messages");
        const data = await res.json();
        const subs: SubscriberRow[] = data.subscribers || [];
        const sub = subs.find((s) => s.id === subscriberId);
        if (cancelled) return;
        if (!sub) {
          setNotFound(true);
          return;
        }
        setEmail(sub.email);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadSubscriber();
    return () => {
      cancelled = true;
    };
  }, [isNew, subscriberId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/messages", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "subscriber",
          id: subscriberId || 0,
          email,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await swalError("Save failed", data.error || "Invalid subscriber email.");
        return;
      }
      await swalToast(isNew ? "Subscriber added" : "Subscriber updated");
      router.push("/admin/subscribers");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/subscribers"
          backLabel="Back to Subscribers"
          title="Edit Subscriber"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading subscriber...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/subscribers"
          backLabel="Back to Subscribers"
          title="Subscriber Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">
            Subscriber #{subscriberId} could not be found.
          </p>
          <Link
            href="/admin/subscribers"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Subscribers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/subscribers"
        backLabel="Back to Subscribers"
        title={isNew ? "Add Newsletter Subscriber" : "Edit Newsletter Subscriber"}
        subtitle="Manage email addresses subscribed to Kusthi Spice harvest alerts & promos."
      />

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 max-w-xl shadow-xs"
      >
        <div>
          <label className="block text-xs font-bold text-[#666666] mb-1">
            Subscriber Email Address *
          </label>
          <input
            required
            type="email"
            placeholder="customer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Add Subscriber" : "Update Subscriber"}
          </button>
          <Link
            href="/admin/subscribers"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
