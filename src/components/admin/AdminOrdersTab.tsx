"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Edit3, Eye, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { OrderRecord } from "@/lib/types";

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<OrderRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.fulfillment_status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        (o.tracking_number || "").toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const pager = usePagination(filtered, 8);

  async function load() {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(data.orders || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(order: OrderRecord) {
    const confirmed = await swalConfirmDelete(
      `Delete order #${order.order_number}?`,
      `This permanently deletes ${order.customer_name}'s order record and items.`
    );
    if (!confirmed) return;
    const res = await fetch(`/api/admin/orders?id=${order.id}`, { method: "DELETE" });
    if (!res.ok) {
      await swalError("Delete failed", "Could not delete order.");
      return;
    }
    if (viewing?.id === order.id) setViewing(null);
    await swalToast("Order deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          Customer Orders ({orders.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search order # / customer..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              pager.setPage(1);
            }}
            className="px-3.5 py-2 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111]"
          >
            <option value="all">All Statuses</option>
            <option value="placed">Placed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Link
            href="/admin/orders/new"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#E3B967]" /> New Order
          </Link>
        </div>
      </div>

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4">
          <div className="flex items-start justify-between border-b border-[#EEEEEE] pb-3">
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[#111111]">
                Order #{viewing.order_number}
              </h3>
              <div className="text-xs text-[#666666]">
                {viewing.customer_name} · {viewing.customer_email} · {viewing.customer_phone}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href={`/admin/orders/${viewing.id}/edit`}
                className="text-xs font-bold text-[#111111] hover:underline"
              >
                Edit Order
              </Link>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="text-xs font-bold text-[#666666] hover:text-[#111111]"
              >
                Close
              </button>
            </div>
          </div>
          <div className="text-xs text-[#666666]">
            <strong>Ship to:</strong> {viewing.shipping_address}, {viewing.shipping_city},{" "}
            {viewing.shipping_state} - {viewing.shipping_postal_code}
          </div>
          {viewing.items && viewing.items.length > 0 && (
            <div className="text-xs bg-[#FAFAFA] rounded-xl p-3 space-y-1">
              {viewing.items.map((i) => (
                <div key={i.id} className="flex justify-between">
                  <span>
                    {i.product_name} ({i.variant_label}) × {i.quantity}
                  </span>
                  <span className="font-semibold">₹{Number(i.line_total_inr).toFixed(0)}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-3 text-xs font-bold text-[#111111]">
            <span>Total: ₹{Number(viewing.total_inr).toFixed(0)}</span>
            <span>Payment: {viewing.payment_status.toUpperCase()}</span>
            <span>Fulfillment: {viewing.fulfillment_status}</span>
            {viewing.tracking_number && <span>Tracking: {viewing.tracking_number}</span>}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAFAFA] text-xs uppercase text-[#666666]">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Items &amp; Total</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Fulfillment</th>
                <th className="p-3.5">Tracking</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
              {pager.pagedItems.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAFAFA]/60">
                  <td className="p-3.5 font-bold text-[#111111]">#{order.order_number}</td>
                  <td className="p-3.5">
                    <div className="font-semibold text-[#111111]">{order.customer_name}</div>
                    <div className="text-[11px] text-[#666666]">{order.customer_email}</div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <div className="font-bold text-[#111111]">
                      ₹{Number(order.total_inr).toFixed(0)}
                    </div>
                    <div className="text-[11px] text-[#666666]">
                      {order.items?.length || 0} line item(s)
                    </div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold uppercase ${
                        order.payment_status === "paid"
                          ? "bg-[#E7F5EE] text-[#1A7F4B]"
                          : order.payment_status === "failed" ||
                            order.payment_status === "refunded"
                          ? "bg-[#FCECE7] text-[#C65328]"
                          : "bg-[#FFF4E5] text-[#9A5B13]"
                      }`}
                    >
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-semibold capitalize ${
                        order.fulfillment_status === "delivered"
                          ? "bg-[#E7F5EE] text-[#1A7F4B]"
                          : order.fulfillment_status === "shipped"
                          ? "bg-[#EFF6FF] text-[#1D4ED8]"
                          : order.fulfillment_status === "processing"
                          ? "bg-[#FFF4E5] text-[#9A5B13]"
                          : order.fulfillment_status === "cancelled"
                          ? "bg-[#FCECE7] text-[#C65328]"
                          : "bg-[#F5F5F5] text-[#111111]"
                      }`}
                    >
                      {order.fulfillment_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs text-[#666666]">
                    {order.tracking_number || "—"}
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewing(order)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#666666] hover:text-[#111111]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <Link
                      href={`/admin/orders/${order.id}/edit`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(order)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#C65328] hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sm text-[#666666]">
                    No orders match this filter.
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
