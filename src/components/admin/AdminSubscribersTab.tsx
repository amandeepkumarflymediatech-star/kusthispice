"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";

interface Subscriber {
  id: number;
  email: string;
  created_at: string;
}

export function AdminSubscribersTab() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const pager = usePagination(subscribers, 10);

  async function load() {
    const res = await fetch("/api/admin/messages");
    const data = await res.json();
    setSubscribers(data.subscribers || []);
  }

  useEffect(() => {
    load();
  }, []);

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          <p className="text-xs text-[#666666]">
            Customers subscribed for harvest releases, recipes, and promo codes.
          </p>
        </div>
        <Link
          href="/admin/subscribers/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
        >
          <Plus className="w-4 h-4 text-[#E3B967]" /> Add Subscriber
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        {subscribers.length === 0 ? (
          <p className="p-6 text-sm text-[#666666]">No subscribers yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                  <tr>
                    <th className="p-3.5">Email Address</th>
                    <th className="p-3.5">Subscribed</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                  {pager.pagedItems.map((s) => (
                    <tr key={s.id} className="hover:bg-[#FAFAFA]/60">
                      <td className="p-3.5 font-semibold text-[#111111]">{s.email}</td>
                      <td className="p-3.5 text-xs text-[#666666]">
                        {s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                        <Link
                          href={`/admin/subscribers/${s.id}/edit`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </Link>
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
              page={pager.page}
              totalPages={pager.totalPages}
              totalItems={pager.totalItems}
              pageSize={pager.pageSize}
              onPageChange={pager.setPage}
              onPageSizeChange={pager.setPageSize}
            />
          </>
        )}
      </div>
    </div>
  );
}
