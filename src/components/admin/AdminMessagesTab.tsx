"use client";

import React, { useEffect, useState } from "react";
import { Edit3, Eye, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";

interface ContactMsg {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at?: string;
}

interface Subscriber {
  id: number;
  email: string;
  created_at: string;
}

export function AdminMessagesTab() {
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [viewingMsg, setViewingMsg] = useState<ContactMsg | null>(null);
  const [addingInquiry, setAddingInquiry] = useState(false);
  const [newInquiry, setNewInquiry] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [subForm, setSubForm] = useState<{ id: number; email: string } | null>(null);

  const messagesPager = usePagination(messages, 6);
  const subsPager = usePagination(subscribers, 8);

  async function load() {
    const res = await fetch("/api/admin/messages");
    const data = await res.json();
    setMessages(data.messages || []);
    setSubscribers(data.subscribers || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function createInquiry(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "message", ...newInquiry }),
    });
    if (!res.ok) {
      await swalError("Failed to create inquiry");
      return;
    }
    setAddingInquiry(false);
    setNewInquiry({ name: "", email: "", subject: "", message: "" });
    await swalToast("Inquiry logged");
    await load();
  }

  async function markStatus(id: number, status: string) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) {
      await swalError("Status update failed");
      return;
    }
    await swalToast(`Marked as ${status}`);
    await load();
  }

  async function deleteMessage(m: ContactMsg) {
    const confirmed = await swalConfirmDelete(`Delete inquiry from "${m.name}"?`);
    if (!confirmed) return;
    const res = await fetch(`/api/admin/messages?kind=message&id=${m.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed");
      return;
    }
    if (viewingMsg?.id === m.id) setViewingMsg(null);
    await swalToast("Inquiry deleted");
    await load();
  }

  async function saveSubscriber(e: React.FormEvent) {
    e.preventDefault();
    if (!subForm) return;
    const isNew = subForm.id === 0;
    const res = await fetch("/api/admin/messages", {
      method: isNew ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "subscriber", id: subForm.id, email: subForm.email }),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Save failed", data.error || "Invalid subscriber email.");
      return;
    }
    setSubForm(null);
    await swalToast(isNew ? "Subscriber added" : "Subscriber updated");
    await load();
  }

  async function deleteSubscriber(s: Subscriber) {
    const confirmed = await swalConfirmDelete(`Remove subscriber "${s.email}"?`);
    if (!confirmed) return;
    const res = await fetch(`/api/admin/messages?kind=subscriber&id=${s.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed");
      return;
    }
    await swalToast("Subscriber removed");
    await load();
  }

  return (
    <div className="space-y-10">
      {/* Contact Inquiries */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Contact Inquiries ({messages.length})
          </h2>
          <button
            type="button"
            onClick={() => setAddingInquiry((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Inquiry
          </button>
        </div>

        {addingInquiry && (
          <form
            onSubmit={createInquiry}
            className="bg-white rounded-2xl border border-[#D4A24C] p-5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                placeholder="Sender Name *"
                value={newInquiry.name}
                onChange={(e) => setNewInquiry({ ...newInquiry, name: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email *"
                value={newInquiry.email}
                onChange={(e) => setNewInquiry({ ...newInquiry, email: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
              <input
                required
                placeholder="Subject *"
                value={newInquiry.subject}
                onChange={(e) => setNewInquiry({ ...newInquiry, subject: e.target.value })}
                className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Message *"
              value={newInquiry.message}
              onChange={(e) => setNewInquiry({ ...newInquiry, message: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="px-5 py-2 rounded-full btn-primary text-xs font-bold">
                Save Inquiry
              </button>
              <button
                type="button"
                onClick={() => setAddingInquiry(false)}
                className="px-4 py-2 rounded-full border border-[#E4DCCB] text-xs font-semibold text-[#5A665E]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {viewingMsg && (
          <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 space-y-3">
            <div className="flex items-start justify-between border-b border-[#F2ECE0] pb-3">
              <div>
                <h3 className="font-serif-display text-lg font-bold text-[#143322]">
                  {viewingMsg.subject}
                </h3>
                <div className="text-xs text-[#5A665E]">
                  From: {viewingMsg.name} ({viewingMsg.email})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingMsg(null)}
                className="text-xs font-bold text-[#5A665E] hover:text-[#143322]"
              >
                Close
              </button>
            </div>
            <p className="text-sm text-[#45544B] whitespace-pre-wrap">{viewingMsg.message}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          {messages.length === 0 ? (
            <p className="p-6 text-sm text-[#5A665E]">No inquiries yet.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                    <tr>
                      <th className="p-3.5">Sender</th>
                      <th className="p-3.5">Subject &amp; Message</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE0]">
                    {messagesPager.pagedItems.map((m) => (
                      <tr key={m.id} className="hover:bg-[#FAF7F0]/60">
                        <td className="p-3.5">
                          <div className="font-semibold text-[#143322]">{m.name}</div>
                          <div className="text-[11px] text-[#5A665E]">{m.email}</div>
                        </td>
                        <td className="p-3.5 max-w-md">
                          <div className="font-semibold text-xs text-[#143322]">{m.subject}</div>
                          <div className="text-xs text-[#5A665E] truncate">{m.message}</div>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={m.status}
                            onChange={(e) => markStatus(m.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-[#E4DCCB] text-xs font-semibold bg-white"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="replied">Replied</option>
                          </select>
                        </td>
                        <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setViewingMsg(m)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#5A665E] hover:text-[#143322]"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMessage(m)}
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
                page={messagesPager.page}
                totalPages={messagesPager.totalPages}
                totalItems={messagesPager.totalItems}
                pageSize={messagesPager.pageSize}
                onPageChange={messagesPager.setPage}
                onPageSizeChange={messagesPager.setPageSize}
              />
            </>
          )}
        </div>
      </section>

      {/* Newsletter Subscribers */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          <button
            type="button"
            onClick={() => setSubForm({ id: 0, email: "" })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> Add Subscriber
          </button>
        </div>

        {subForm && (
          <form
            onSubmit={saveSubscriber}
            className="bg-white rounded-2xl border border-[#D4A24C] p-4 flex flex-wrap items-center gap-3"
          >
            <input
              required
              type="email"
              placeholder="Subscriber email address *"
              value={subForm.email}
              onChange={(e) => setSubForm({ ...subForm, email: e.target.value })}
              className="flex-1 min-w-[240px] px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <button type="submit" className="px-5 py-2 rounded-full btn-primary text-xs font-bold">
              {subForm.id === 0 ? "Add Subscriber" : "Update Email"}
            </button>
            <button
              type="button"
              onClick={() => setSubForm(null)}
              className="px-4 py-2 rounded-full border border-[#E4DCCB] text-xs font-semibold text-[#5A665E]"
            >
              Cancel
            </button>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
          {subscribers.length === 0 ? (
            <p className="p-6 text-sm text-[#5A665E]">No subscribers yet.</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
                    <tr>
                      <th className="p-3.5">Email Address</th>
                      <th className="p-3.5">Subscribed</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE0]">
                    {subsPager.pagedItems.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FAF7F0]/60">
                        <td className="p-3.5 font-semibold text-[#143322]">{s.email}</td>
                        <td className="p-3.5 text-xs text-[#5A665E]">
                          {s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSubForm({ id: s.id, email: s.email })}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubscriber(s)}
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
                page={subsPager.page}
                totalPages={subsPager.totalPages}
                totalItems={subsPager.totalItems}
                pageSize={subsPager.pageSize}
                onPageChange={subsPager.setPage}
                onPageSizeChange={subsPager.setPageSize}
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
