"use client";

import React, { useEffect, useState } from "react";
import type { OrderRecord } from "@/lib/types";

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    setOrders(data.orders || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateOrder(
    orderId: number,
    fulfillment_status: string,
    tracking_number: string,
    notifyCustomer: boolean
  ) {
    setMsg(null);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        fulfillment_status,
        tracking_number,
        notifyCustomer,
      }),
    });
    if (res.ok) {
      setMsg("Order status updated" + (notifyCustomer ? " & email sent via Nodemailer." : "."));
      await load();
    }
  }

  return (
    <div className="space-y-5">
      <h2 className="font-serif-display text-2xl font-bold text-[#143322]">
        Customer Orders ({orders.length})
      </h2>
      {msg && (
        <div className="p-3 rounded-xl bg-[#E7F5EE] text-[#143322] text-xs font-semibold">
          {msg}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E4DCCB] p-8 text-center text-sm text-[#5A665E]">
          No orders placed yet. Orders paid through Stripe Checkout will appear here automatically.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderRowCard key={order.id} order={order} onSave={updateOrder} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderRowCard({
  order,
  onSave,
}: {
  order: OrderRecord;
  onSave: (
    orderId: number,
    status: string,
    tracking: string,
    notify: boolean
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<string>(order.fulfillment_status);
  const [tracking, setTracking] = useState(order.tracking_number || "");
  const [notify, setNotify] = useState(true);

  return (
    <div className="bg-white rounded-2xl border border-[#E4DCCB] p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-bold text-[#143322]">#{order.order_number}</span>
          <span className="text-xs text-[#5A665E] ml-3">
            {order.customer_name} · {order.customer_email} · {order.customer_phone}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-[#FAF7F0] border border-[#E4DCCB] uppercase">
            Stripe: {order.payment_status}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#143322] text-[#D4A24C]">
            ₹{Number(order.total_inr).toFixed(0)}
          </span>
        </div>
      </div>

      <div className="text-xs text-[#5A665E]">
        Ship to: {order.shipping_address}, {order.shipping_city}, {order.shipping_state} -{" "}
        {order.shipping_postal_code}
      </div>

      {order.items && order.items.length > 0 && (
        <div className="text-xs bg-[#FAF7F0] rounded-xl p-3 space-y-1">
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between">
              <span>
                {i.product_name} ({i.variant_label}) × {i.quantity}
              </span>
              <span className="font-semibold">₹{Number(i.line_total_inr).toFixed(0)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-[#E4DCCB] text-xs font-semibold"
        >
          <option value="placed">Placed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <input
          placeholder="Tracking number"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-[#E4DCCB] text-xs"
        />

        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            checked={notify}
            onChange={(e) => setNotify(e.target.checked)}
          />
          Email customer via Nodemailer
        </label>

        <button
          type="button"
          onClick={() => onSave(order.id, status, tracking, notify)}
          className="ml-auto px-4 py-1.5 rounded-full btn-primary text-xs font-bold"
        >
          Update Order
        </button>
      </div>
    </div>
  );
}
