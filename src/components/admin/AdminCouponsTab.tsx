"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { Coupon } from "@/lib/types";

export function AdminCouponsTab() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const pager = usePagination(coupons, 8);

  async function load() {
    const res = await fetch("/api/admin/marketing");
    const data = await res.json();
    setCoupons(data.coupons || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(c: Coupon) {
    const confirmed = await swalConfirmDelete(`Delete coupon "${c.code}"?`);
    if (!confirmed) return;
    const res = await fetch(`/api/admin/marketing?kind=coupon&id=${c.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      await swalError("Delete failed", "Could not remove coupon.");
      return;
    }
    await swalToast("Coupon deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
            Promo Coupons ({coupons.length})
          </h2>
          <p className="text-xs text-[#666666]">
            Create and manage discount codes applied at storefront checkout.
          </p>
        </div>
        <Link
          href="/admin/coupons/new"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs font-bold"
        >
          <Plus className="w-4 h-4 text-[#E3B967]" /> Add Coupon
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Discount</th>
                <th className="p-3.5">Min Order</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5">
                    <div className="font-bold text-[#111111]">{c.code}</div>
                    {c.description && (
                      <div className="text-xs text-[#666666]">{c.description}</div>
                    )}
                  </td>
                  <td className="p-3.5 text-xs font-bold text-[#111111]">
                    {c.discount_value}
                    {c.discount_type === "percent" ? "%" : "₹"} off
                  </td>
                  <td className="p-3.5 text-xs text-[#666666]">
                    ₹{Number(c.min_order_inr).toFixed(0)}
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        c.is_active
                          ? "bg-[#E7F5EE] text-[#111111]"
                          : "bg-[#EEEEEE] text-[#666666]"
                      }`}
                    >
                      {c.is_active ? "Active" : "Paused"}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <Link
                      href={`/admin/coupons/${c.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-[#666666]">
                    No promo coupons yet.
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
