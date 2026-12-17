"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";

interface InquiryFormState {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
}

const emptyInquiry: InquiryFormState = {
  id: 0,
  name: "",
  email: "",
  subject: "",
  message: "",
  status: "new",
};

export function InquiryFormPage({ inquiryId }: { inquiryId?: number }) {
  const router = useRouter();
  const isNew = !inquiryId;
  const [form, setForm] = useState<InquiryFormState>(emptyInquiry);
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function loadInquiry() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/messages");
        const data = await res.json();
        const messages: InquiryFormState[] = data.messages || [];
        const msg = messages.find((m) => m.id === inquiryId);
        if (cancelled) return;
        if (!msg) {
          setNotFound(true);
          return;
        }
        setForm({
          id: msg.id,
          name: msg.name,
          email: msg.email,
          subject: msg.subject,
          message: msg.message,
          status: msg.status || "new",
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInquiry();
    return () => {
      cancelled = true;
    };
  }, [isNew, inquiryId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/messages", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "message",
          ...form,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await swalError("Failed to save inquiry", data.error || "Please check inquiry details.");
        return;
      }
      await swalToast(isNew ? "Inquiry logged" : "Inquiry updated");
      router.push("/admin/messages");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/messages"
          backLabel="Back to Messages"
          title="Edit Contact Inquiry"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading inquiry...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/messages"
          backLabel="Back to Messages"
          title="Inquiry Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Inquiry #{inquiryId} could not be found.</p>
          <Link
            href="/admin/messages"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Messages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/messages"
        backLabel="Back to Messages"
        title={isNew ? "Add Contact Inquiry" : `Edit Inquiry: ${form.subject}`}
        subtitle="Log or update customer contact inquiries and response status."
      />

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Sender Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white font-semibold"
          >
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
        </div>

        <input
          required
          placeholder="Subject *"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
        />

        <textarea
          required
          rows={5}
          placeholder="Message *"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
        />

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Save Inquiry" : "Update Inquiry"}
          </button>
          <Link
            href="/admin/messages"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
