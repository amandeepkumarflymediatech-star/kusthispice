"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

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

interface EditOrderState {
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
  total_inr: number;
  items: OrderItemRecord[];
}

export function OrderFormPage({ orderId }: { orderId?: number }) {
  const router = useRouter();
  const isNew = !orderId;
  const [newOrder, setNewOrder] = useState({ ...emptyNewOrder });
  const [editOrder, setEditOrder] = useState<EditOrderState | null>(null);
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function loadOrder() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/orders");
        const data = await res.json();
        const list: OrderRecord[] = data.orders || [];
        const order = list.find((o) => o.id === orderId);
        if (cancelled) return;
        if (!order) {
          setNotFound(true);
          return;
        }
        setEditOrder({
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
          total_inr: Number(order.total_inr),
          items: order.items || [],
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadOrder();
    return () => {
      cancelled = true;
    };
  }, [isNew, orderId]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const total =
        Number(newOrder.item_price_inr) * Math.max(1, Number(newOrder.item_quantity));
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
      await swalToast(`Order #${data.order_number} created`);
      router.push("/admin/orders");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editOrder) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editOrder),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        await swalError("Update failed", data.error || "Could not update order.");
        return;
      }
      await swalToast(
        editOrder.notifyCustomer ? "Order updated & customer emailed" : "Order updated"
      );
      router.push("/admin/orders");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/orders"
          backLabel="Back to Orders"
          title="Edit Order"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading order details...
        </div>
      </div>
    );
  }

  if (notFound || (!isNew && !editOrder)) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/orders"
          backLabel="Back to Orders"
          title="Order Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Order #{orderId} could not be found.</p>
          <Link
            href="/admin/orders"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Orders
          </Link>
        </div>
      </div>
    );
  }

  if (isNew) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/orders"
          backLabel="Back to Orders"
          title="Create Manual / Phone Order"
          subtitle="Record offline or phone orders directly into MySQL fulfillment."
        />

        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Customer Name *"
              value={newOrder.customer_name}
              onChange={(e) => setNewOrder({ ...newOrder, customer_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              required
              type="email"
              placeholder="Customer Email *"
              value={newOrder.customer_email}
              onChange={(e) => setNewOrder({ ...newOrder, customer_email: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              placeholder="Phone"
              value={newOrder.customer_phone}
              onChange={(e) => setNewOrder({ ...newOrder, customer_phone: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              placeholder="Shipping Address"
              value={newOrder.shipping_address}
              onChange={(e) =>
                setNewOrder({ ...newOrder, shipping_address: e.target.value })
              }
              className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              placeholder="City"
              value={newOrder.shipping_city}
              onChange={(e) => setNewOrder({ ...newOrder, shipping_city: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              placeholder="PIN Code"
              value={newOrder.shipping_postal_code}
              onChange={(e) =>
                setNewOrder({ ...newOrder, shipping_postal_code: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Spice Item Name *"
              value={newOrder.item_name}
              onChange={(e) => setNewOrder({ ...newOrder, item_name: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              placeholder="Pack Variant (e.g. 100g Jar)"
              value={newOrder.item_variant}
              onChange={(e) => setNewOrder({ ...newOrder, item_variant: e.target.value })}
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              type="number"
              required
              placeholder="Unit Price (₹)"
              value={newOrder.item_price_inr}
              onChange={(e) =>
                setNewOrder({ ...newOrder, item_price_inr: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Qty"
              value={newOrder.item_quantity}
              onChange={(e) =>
                setNewOrder({ ...newOrder, item_quantity: Number(e.target.value) })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={newOrder.payment_status}
              onChange={(e) =>
                setNewOrder({ ...newOrder, payment_status: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
            >
              <option value="paid">Paid</option>
              <option value="pending">Payment Pending</option>
            </select>
            <select
              value={newOrder.fulfillment_status}
              onChange={(e) =>
                setNewOrder({ ...newOrder, fulfillment_status: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
            >
              <option value="placed">Placed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
            <input
              placeholder="Tracking Number (optional)"
              value={newOrder.tracking_number}
              onChange={(e) =>
                setNewOrder({ ...newOrder, tracking_number: e.target.value })
              }
              className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <input
            placeholder="Admin Notes"
            value={newOrder.notes}
            onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create Order"}
            </button>
            <Link
              href="/admin/orders"
              className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/orders"
        backLabel="Back to Orders"
        title={`Edit Order #${editOrder!.order_number}`}
        subtitle={`Order total ₹${editOrder!.total_inr.toFixed(0)} · Update fulfillment, tracking, and notify the customer.`}
      />

      {editOrder!.items.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[#666666]">
            Line Items
          </div>
          <div className="space-y-1.5 text-xs">
            {editOrder!.items.map((item) => (
              <div key={item.id} className="flex justify-between py-1 border-b border-[#F3F3F3] last:border-0">
                <span className="font-medium text-[#111111]">
                  {item.product_name} ({item.variant_label}) × {item.quantity}
                </span>
                <span className="font-bold text-[#111111]">
                  ₹{Number(item.line_total_inr).toFixed(0)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={handleUpdate}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            placeholder="Customer Name"
            value={editOrder!.customer_name}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, customer_name: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            required
            type="email"
            placeholder="Customer Email"
            value={editOrder!.customer_email}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, customer_email: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="Customer Phone"
            value={editOrder!.customer_phone}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, customer_phone: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            placeholder="Shipping Address"
            value={editOrder!.shipping_address}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, shipping_address: e.target.value })
            }
            className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="City"
            value={editOrder!.shipping_city}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, shipping_city: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
          <input
            placeholder="PIN Code"
            value={editOrder!.shipping_postal_code}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, shipping_postal_code: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={editOrder!.fulfillment_status}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, fulfillment_status: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm font-semibold bg-white"
          >
            <option value="placed">Placed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={editOrder!.payment_status}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, payment_status: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm font-semibold bg-white"
          >
            <option value="pending">Payment Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <input
            placeholder="Tracking Number"
            value={editOrder!.tracking_number}
            onChange={(e) =>
              setEditOrder({ ...editOrder!, tracking_number: e.target.value })
            }
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <input
          placeholder="Admin Notes"
          value={editOrder!.notes}
          onChange={(e) => setEditOrder({ ...editOrder!, notes: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#EEEEEE]">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
            <input
              type="checkbox"
              checked={editOrder!.notifyCustomer}
              onChange={(e) =>
                setEditOrder({ ...editOrder!, notifyCustomer: e.target.checked })
              }
            />
            Email customer update via Nodemailer
          </label>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/orders"
              className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Order Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
