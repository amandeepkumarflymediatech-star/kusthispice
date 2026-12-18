"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Film, ImageIcon, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Testimonial } from "@/lib/types";

export function AdminTestimonialsTab() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const pager = usePagination(testimonials, 8);

  async function load() {
    const res = await fetch("/api/admin/marketing");
    const data = await res.json();
    setTestimonials(data.testimonials || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(t: Testimonial) {
    const confirmed = await swalConfirmDelete(
      `Delete testimonial from "${t.customer_name}"?`
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/marketing?kind=testimonial&id=${t.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed", "Could not remove testimonial.");
      return;
    }
    await swalToast("Testimonial deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Customer Testimonials ({testimonials.length})
          </h2>
          <p className="text-xs text-[#666666]">
            Manage verified buyer reviews, customer photos, and review videos featured on the homepage.
          </p>
        </div>
        <Link
          href="/admin/testimonials/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
        >
          <Plus className="w-4 h-4 text-[#E3B967]" /> Add Testimonial
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Media</th>
                <th className="p-3.5">Quote</th>
                <th className="p-3.5">Rating</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((t) => (
                <tr key={t.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5">
                    <div className="font-semibold text-[#111111]">{t.customer_name}</div>
                    <div className="text-[11px] text-[#666666]">
                      {t.customer_role || t.product_name || "Verified Buyer"}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-2">
                      {t.image_url ? (
                        <img
                          src={t.image_url}
                          alt={t.customer_name}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E5E5E5] shrink-0"
                        />
                      ) : null}
                      <div className="flex flex-col gap-1">
                        {t.video_url && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] text-[#E3B967] px-2 py-0.5 text-[10px] font-bold w-fit">
                            <Film className="w-3 h-3" /> Video
                          </span>
                        )}
                        {t.image_url && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F5] text-[#111111] px-2 py-0.5 text-[10px] font-semibold w-fit">
                            <ImageIcon className="w-3 h-3" /> Photo
                          </span>
                        )}
                        {!t.video_url && !t.image_url && (
                          <span className="text-[11px] text-[#999999]">Text only</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-3.5 text-xs text-[#666666] max-w-md">{t.quote}</td>
                  <td className="p-3.5 text-xs font-bold text-[#111111]">{t.rating} ★</td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        t.is_active
                          ? "bg-[#E7F5EE] text-[#111111]"
                          : "bg-[#EEEEEE] text-[#666666]"
                      }`}
                    >
                      {t.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <Link
                      href={`/admin/testimonials/${t.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(t)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {testimonials.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sm text-[#666666]">
                    No testimonials yet.
                  </td>
                </tr>
              )}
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
      </div>
    </div>
  );
}
