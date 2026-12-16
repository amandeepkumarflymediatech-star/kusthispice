"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PackageCheck, Search } from "lucide-react";
import type { OrderRecord } from "@/lib/types";

export function TrackOrderClient() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber
        )}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <form
        onSubmit={handleLookup}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-8 space-y-4 shadow-xs"
      >
        <h2 className="font-serif-display text-2xl font-bold text-[#111111]">
          Lookup Your Order
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Order Number (e.g. KS-123456-789)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
          <input
            type="email"
            required
            placeholder="Checkout Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-4 py-3 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#111111] hover:bg-black text-white font-semibold text-sm transition-colors"
        >
          <Search className="w-4 h-4" />
          {loading ? "Checking..." : "Track Order"}
        </button>
        {error && <p className="text-sm text-[#C65328]">{error}</p>}
      </form>

      {order && (
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
            <div>
              <div className="text-xs text-[#666666]">Order Number</div>
              <div className="font-serif-display text-2xl font-bold text-[#111111]">
                #{order.order_number}
              </div>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111] text-xs font-semibold uppercase">
                Payment: {order.payment_status}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#111111] text-white text-xs font-semibold uppercase">
                Status: {order.fulfillment_status}
              </span>
            </div>
          </div>

          {order.tracking_number && (
            <div className="p-3.5 rounded-lg bg-[#F7F7F7] flex items-center gap-2 text-sm">
              <PackageCheck className="w-5 h-5 text-[#111111]" />
              <span>
                Tracking Number: <strong>{order.tracking_number}</strong>
              </span>
            </div>
          )}

          <div className="space-y-2">
            {(order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-sm py-2 border-b border-[#F0F0F0]"
              >
                <span>
                  {item.product_name} ({item.variant_label}) × {item.quantity}
                </span>
                <span className="font-semibold">
                  ₹{Number(item.line_total_inr).toFixed(0)}
                </span>
              </div>
            ))}
          </div>

          <div className="text-right font-bold text-lg text-[#111111]">
            Total: ₹{Number(order.total_inr).toFixed(0)}
          </div>
          <div className="text-center pt-2">
            <Link href="/shop" className="text-xs font-semibold text-[#111111] hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
