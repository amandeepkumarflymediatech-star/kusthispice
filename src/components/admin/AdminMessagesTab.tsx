"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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

export function AdminMessagesTab() {
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [viewingMsg, setViewingMsg] = useState<ContactMsg | null>(null);
  const messagesPager = usePagination(messages, 8);

  async function load() {
    const res = await fetch("/api/admin/messages");
    const data = await res.json();
    setMessages(data.messages || []);
  }

  useEffect(() => {
    load();
  }, []);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Contact Inquiries ({messages.length})
          </h2>
          <p className="text-xs text-[#666666]">
            Customer support messages, bulk spice quotes, and reply status tracking.
          </p>
        </div>
        <Link
          href="/admin/messages/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
        >
          <Plus className="w-4 h-4 text-[#E3B967]" /> Add Inquiry
        </Link>
      </div>

      {viewingMsg && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-3">
          <div className="flex items-start justify-between border-b border-[#EEEEEE] pb-3">
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                {viewingMsg.subject}
              </h3>
              <div className="text-xs text-[#666666]">
                From: {viewingMsg.name} ({viewingMsg.email})
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/admin/messages/${viewingMsg.id}/edit`}
                className="text-xs font-bold text-[#111111] hover:underline"
              >
                Edit Inquiry
              </Link>
              <button
                type="button"
                onClick={() => setViewingMsg(null)}
                className="text-xs font-bold text-[#666666] hover:text-[#111111]"
              >
                Close
              </button>
            </div>
          </div>
          <p className="text-sm text-[#45544B] whitespace-pre-wrap">{viewingMsg.message}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        {messages.length === 0 ? (
          <p className="p-6 text-sm text-[#666666]">No inquiries yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                  <tr>
                    <th className="p-3.5">Sender</th>
                    <th className="p-3.5">Subject &amp; Message</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                  {messagesPager.pagedItems.map((m) => (
                    <tr key={m.id} className="hover:bg-[#FAFAFA]/60">
                      <td className="p-3.5">
                        <div className="font-semibold text-[#111111]">{m.name}</div>
                        <div className="text-[11px] text-[#666666]">{m.email}</div>
                      </td>
                      <td className="p-3.5 max-w-md">
                        <div className="font-semibold text-xs text-[#111111]">{m.subject}</div>
                        <div className="text-xs text-[#666666] truncate">{m.message}</div>
                      </td>
                      <td className="p-3.5">
                        <select
                          value={m.status}
                          onChange={(e) => markStatus(m.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-[#E5E5E5] text-xs font-semibold bg-white"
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
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#666666] hover:text-[#111111]"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <Link
                          href={`/admin/messages/${m.id}/edit`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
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
    </div>
  );
}
