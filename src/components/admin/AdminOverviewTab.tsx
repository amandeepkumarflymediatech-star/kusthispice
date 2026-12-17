"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import type { OrderRecord } from "@/lib/types";

export function AdminOverviewTab() {
  const [overview, setOverview] = useState<{
    kpis?: {
      total_revenue: number;
      total_orders: number;
      paid_orders: number;
      active_products: number;
      published_blogs: number;
      subscribers: number;
      unread_messages: number;
    };
    recentOrders?: OrderRecord[];
    health?: {
      db: { ok: boolean; error?: string };
      stripeConfigured: boolean;
      smtpConfigured: boolean;
    };
  }>({});

  useEffect(() => {
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setOverview)
      .catch(() => {});
  }, []);

  const recentOrdersPager = usePagination(overview.recentOrders || [], 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
            Storefront Command Center
          </h1>
          <p className="text-xs text-[#666666] mt-1">
            Live overview of orders, spice catalog, blog articles, and store health.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span
            className={`px-3 py-1 rounded-full ${
              overview.health?.db.ok
                ? "bg-[#E7F5EE] text-[#111111]"
                : "bg-[#FCECE7] text-[#A82412]"
            }`}
          >
            MySQL: {overview.health?.db.ok ? "Connected" : "Offline"}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${
              overview.health?.stripeConfigured
                ? "bg-[#E7F5EE] text-[#111111]"
                : "bg-[#FFF4E5] text-[#7A5311]"
            }`}
          >
            Stripe: {overview.health?.stripeConfigured ? "Configured" : "Add Key in .env"}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${
              overview.health?.smtpConfigured
                ? "bg-[#E7F5EE] text-[#111111]"
                : "bg-[#FFF4E5] text-[#7A5311]"
            }`}
          >
            Nodemailer: {overview.health?.smtpConfigured ? "Configured" : "Preview Mode"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Paid Revenue", val: `₹${Number(overview.kpis?.total_revenue || 0).toFixed(0)}`, href: "/admin/orders" },
          { label: "Total Orders", val: overview.kpis?.total_orders ?? 0, href: "/admin/orders" },
          { label: "Active Spices", val: overview.kpis?.active_products ?? 0, href: "/admin/products" },
          { label: "Published Blogs", val: overview.kpis?.published_blogs ?? 0, href: "/admin/blog" },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl border border-[#E5E5E5] p-5 hover:border-[#111111] transition-colors"
          >
            <div className="text-xs font-semibold text-[#666666] uppercase">{card.label}</div>
            <div className="font-serif-display text-3xl font-bold text-[#111111] mt-1">
              {card.val}
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="p-5 border-b border-[#EEEEEE] flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-bold text-[#111111]">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:text-[#111111]"
          >
            Manage All Orders <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {(overview.recentOrders || []).length === 0 ? (
          <p className="p-6 text-sm text-[#666666]">No orders recorded yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
                  <tr>
                    <th className="p-3.5">Order #</th>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Total</th>
                    <th className="p-3.5">Payment</th>
                    <th className="p-3.5">Fulfillment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                  {recentOrdersPager.pagedItems.map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAFAFA]/60">
                      <td className="p-3.5 font-bold text-[#111111]">#{o.order_number}</td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#111111]">{o.customer_name}</div>
                        <div className="text-xs text-[#666666]">{o.customer_email}</div>
                      </td>
                      <td className="p-3.5 font-bold text-[#111111]">
                        ₹{Number(o.total_inr).toFixed(0)}
                      </td>
                      <td className="p-3.5 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] font-semibold uppercase">
                          {o.payment_status}
                        </span>
                      </td>
                      <td className="p-3.5 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E7F5EE] text-[#111111] font-semibold capitalize">
                          {o.fulfillment_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <AdminPagination
              page={recentOrdersPager.page}
              totalPages={recentOrdersPager.totalPages}
              totalItems={recentOrdersPager.totalItems}
              pageSize={recentOrdersPager.pageSize}
              onPageChange={recentOrdersPager.setPage}
              onPageSizeChange={recentOrdersPager.setPageSize}
            />
          </>
        )}
      </div>
    </div>
  );
}
