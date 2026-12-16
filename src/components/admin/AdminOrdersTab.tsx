"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Edit3, Eye, Plus, Search, Trash2 } from "lucide-react";
import { AdminPagination, usePagination } from "./AdminPagination";
import { swalConfirmDelete, swalError, swalToast } from "@/lib/swal";
import type { OrderRecord } from "@/lib/types";

const emptyNewOrder = {
  customer_name: "",
  customer_email: "",
  customer_phone: "",
  shipping_address: "",
  shipping_city: "",
  shipping_state: "",
  shipping_postal_code: "",
  item_name: "Turmeric Powder",
  item_variant: "100g Jar",
  item_price_inr: 149,
  item_quantity: 1,
  payment_status: "paid",
  fulfillment_status: "placed",
  tracking_number: "",
  notes: "",
};

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [newOrder, setNewOrder] = useState({ ...emptyNewOrder });
  const [viewing, setViewing] = useState<OrderRecord | null>(null);
  const [editing, setEditing] = useState<{
    orderId: number;
    order_number: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_address: string;
    shipping_city: string;
    shipping_state: string;
    shipping_postal_code: string;
    payment_status: string;
    fulfillment_status: string;
    tracking_number: string;
    notes: string;
    notifyCustomer: boolean;
  } | null>(null);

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

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const total = Number(newOrder.item_price_inr) * Math.max(1, Number(newOrder.item_quantity));
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newOrder, subtotal_inr: total, total_inr: total }),
    });
    const data = await res.json();
    if (!res.ok) {
      await swalError("Create order failed", data.error || "Please check order fields.");
      return;
    }
    setCreating(false);
    setNewOrder({ ...emptyNewOrder });
    await swalToast(`Order #${data.order_number} created`);
    await load();
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      await swalError("Update failed", data.error || "Could not update order.");
      return;
    }
    setEditing(null);
    await swalToast(
      editing.notifyCustomer
        ? "Order updated & customer emailed"
        : "Order updated"
    );
    await load();
  }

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
    if (editing?.orderId === order.id) setEditing(null);
    await swalToast("Order deleted");
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
          Customer Orders ({orders.length})
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5A665E] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                pager.setPage(1);
              }}
              placeholder="Search order # / customer..."
              className="pl-9 pr-3 py-2 rounded-full border border-[#E4DCCB] bg-white text-xs outline-none focus:border-[#143322]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              pager.setPage(1);
            }}
            className="px-3.5 py-2 rounded-full border border-[#E4DCCB] bg-white text-xs font-semibold text-[#143322]"
          >
            <option value="all">All Statuses</option>
            <option value="placed">Placed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            type="button"
            onClick={() => {
              setViewing(null);
              setEditing(null);
              setCreating((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            <Plus className="w-4 h-4 text-[#D4A24C]" /> New Order
          </button>
        </div>
      </div>

      {creating && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#D4A24C] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#F2ECE0] pb-3">
            <h3 className="font-serif-display text-xl font-bold text-[#143322]">
              Create Manual / Phone Order
            </h3>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="text-xs text-[#5A665E] hover:underline"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Customer Name *"
              value={newOrder.customer_name}
              onChange={(e) => setNewOrder({ ...newOrder, customer_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              required
              type="email"
              placeholder="Customer Email *"
              value={newOrder.customer_email}
              onChange={(e) => setNewOrder({ ...newOrder, customer_email: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Phone"
              value={newOrder.customer_phone}
              onChange={(e) => setNewOrder({ ...newOrder, customer_phone: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              placeholder="Shipping Address"
              value={newOrder.shipping_address}
              onChange={(e) => setNewOrder({ ...newOrder, shipping_address: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="City"
              value={newOrder.shipping_city}
              onChange={(e) => setNewOrder({ ...newOrder, shipping_city: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="PIN Code"
              value={newOrder.shipping_postal_code}
              onChange={(e) => setNewOrder({ ...newOrder, shipping_postal_code: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Spice Item Name *"
              value={newOrder.item_name}
              onChange={(e) => setNewOrder({ ...newOrder, item_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Pack Variant (e.g. 100g Jar)"
              value={newOrder.item_variant}
              onChange={(e) => setNewOrder({ ...newOrder, item_variant: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              type="number"
              required
              placeholder="Unit Price (₹)"
              value={newOrder.item_price_inr}
              onChange={(e) => setNewOrder({ ...newOrder, item_price_inr: Number(e.target.value) })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Qty"
              value={newOrder.item_quantity}
              onChange={(e) => setNewOrder({ ...newOrder, item_quantity: Number(e.target.value) })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-full btn-primary text-sm font-bold">
            Create Order
          </button>
        </form>
      )}

      {viewing && (
        <div className="bg-white rounded-2xl border border-[#E4DCCB] p-6 space-y-4">
          <div className="flex items-start justify-between border-b border-[#F2ECE0] pb-3">
            <div>
              <h3 className="font-serif-display text-xl font-bold text-[#143322]">
                Order #{viewing.order_number}
              </h3>
              <div className="text-xs text-[#5A665E]">
                {viewing.customer_name} · {viewing.customer_email} · {viewing.customer_phone}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setViewing(null)}
              className="text-xs font-bold text-[#5A665E] hover:text-[#143322]"
            >
              Close
            </button>
          </div>
          <div className="text-xs text-[#5A665E]">
            <strong>Ship to:</strong> {viewing.shipping_address}, {viewing.shipping_city},{" "}
            {viewing.shipping_state} - {viewing.shipping_postal_code}
          </div>
          {viewing.items && viewing.items.length > 0 && (
            <div className="text-xs bg-[#FAF7F0] rounded-xl p-3 space-y-1">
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
          <div className="flex flex-wrap gap-3 text-xs font-bold text-[#143322]">
            <span>Total: ₹{Number(viewing.total_inr).toFixed(0)}</span>
            <span>Payment: {viewing.payment_status.toUpperCase()}</span>
            <span>Fulfillment: {viewing.fulfillment_status}</span>
            {viewing.tracking_number && <span>Tracking: {viewing.tracking_number}</span>}
          </div>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleUpdate}
          className="bg-white rounded-2xl border border-[#D4A24C] p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#F2ECE0] pb-3">
            <h3 className="font-serif-display text-xl font-bold text-[#143322]">
              Update Order #{editing.order_number}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[#5A665E] hover:underline"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Customer Name"
              value={editing.customer_name}
              onChange={(e) => setEditing({ ...editing, customer_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              required
              type="email"
              placeholder="Customer Email"
              value={editing.customer_email}
              onChange={(e) => setEditing({ ...editing, customer_email: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
            <input
              placeholder="Customer Phone"
              value={editing.customer_phone}
              onChange={(e) => setEditing({ ...editing, customer_phone: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={editing.fulfillment_status}
              onChange={(e) => setEditing({ ...editing, fulfillment_status: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm font-semibold"
            >
              <option value="placed">Placed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={editing.payment_status}
              onChange={(e) => setEditing({ ...editing, payment_status: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm font-semibold"
            >
              <option value="pending">Payment Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
            <input
              placeholder="Tracking Number"
              value={editing.tracking_number}
              onChange={(e) => setEditing({ ...editing, tracking_number: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
            />
          </div>
          <input
            placeholder="Admin Notes"
            value={editing.notes}
            onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E4DCCB] text-sm"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#143322]">
              <input
                type="checkbox"
                checked={editing.notifyCustomer}
                onChange={(e) => setEditing({ ...editing, notifyCustomer: e.target.checked })}
              />
              Email customer update via Nodemailer
            </label>
            <button type="submit" className="px-6 py-2.5 rounded-full btn-primary text-sm font-bold">
              Save Order Changes
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FAF7F0] text-xs uppercase text-[#5A665E]">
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
            <tbody className="divide-y divide-[#F2ECE0]">
              {pager.pagedItems.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF7F0]/60">
                  <td className="p-3.5 font-bold text-[#143322]">#{order.order_number}</td>
                  <td className="p-3.5">
                    <div className="font-semibold text-[#143322]">{order.customer_name}</div>
                    <div className="text-[11px] text-[#5A665E]">{order.customer_email}</div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <div className="font-bold text-[#143322]">
                      ₹{Number(order.total_inr).toFixed(0)}
                    </div>
                    <div className="text-[11px] text-[#5A665E]">
                      {order.items?.length || 0} line item(s)
                    </div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#E4DCCB] font-semibold uppercase">
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E7F5EE] text-[#143322] font-semibold capitalize">
                      {order.fulfillment_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-xs text-[#5A665E]">
                    {order.tracking_number || "—"}
                  </td>
                  <td className="p-3.5 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setCreating(false);
                        setEditing(null);
                        setViewing(order);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#5A665E] hover:text-[#143322]"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCreating(false);
                        setViewing(null);
                        setEditing({
                          orderId: order.id,
                          order_number: order.order_number,
                          customer_name: order.customer_name,
                          customer_email: order.customer_email,
                          customer_phone: order.customer_phone,
                          shipping_address: order.shipping_address,
                          shipping_city: order.shipping_city,
                          shipping_state: order.shipping_state,
                          shipping_postal_code: order.shipping_postal_code,
                          payment_status: order.payment_status,
                          fulfillment_status: order.fulfillment_status,
                          tracking_number: order.tracking_number || "",
                          notes: order.notes || "",
                          notifyCustomer: true,
                        });
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#143322] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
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
                  <td colSpan={7} className="p-8 text-center text-sm text-[#5A665E]">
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
