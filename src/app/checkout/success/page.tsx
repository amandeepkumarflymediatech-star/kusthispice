"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useCart } from "@/components/CartContext";
import type { OrderRecord } from "@/lib/types";

function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderNumber = params.get("orderNumber");
  const email = params.get("email");
  const { clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (orderNumber && email) {
      (async () => {
        try {
          const res = await fetch(
            `/api/orders/track?orderNumber=${encodeURIComponent(
              orderNumber
            )}&email=${encodeURIComponent(email)}`
          );
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Could not load order");
          } else {
            setOrder(data.order || null);
            clearCart();
          }
        } catch {
          setError("Error loading order.");
        } finally {
          setLoading(false);
        }
      })();
      return;
    }

    if (!sessionId) {
      setError("Missing order verification reference.");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not verify payment");
        } else {
          setOrder(data.order || null);
          if (data.paid) {
            clearCart();
          }
        }
      } catch {
        setError("Error verifying payment.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, orderNumber, email]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#111111]" />
        <p className="text-sm text-[#666666]">Confirming your order...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-xl border border-[#E5E5E5] p-10 text-center space-y-4">
        <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
          Order Confirmation Status
        </h1>
        <p className="text-sm text-[#C65328]">{error || "Order not found."}</p>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 rounded-md bg-[#111111] text-white text-sm font-semibold"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] p-8 sm:p-10 space-y-6">
      <div className="text-center space-y-2">
        <CheckCircle2 className="w-12 h-12 text-[#1A7F4B] mx-auto" />
        <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#111111]">
          Order Confirmed!
        </h1>
        <p className="text-sm text-[#666666]">
          Order <strong>#{order.order_number}</strong> · Confirmation emailed to{" "}
          <strong>{order.customer_email}</strong>
        </p>
      </div>

      <div className="border-t border-b border-[#E5E5E5] py-4 space-y-2">
        {(order.items || []).map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.product_name} ({item.variant_label}) × {item.quantity}
            </span>
            <span className="font-semibold">₹{Number(item.line_total_inr).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between font-bold text-lg text-[#111111]">
        <span>Total {order.payment_status === "paid" ? "Paid" : "Payable"}</span>
        <span>₹{Number(order.total_inr).toFixed(2)}</span>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/track-order"
          className="px-6 py-3 rounded-md border border-[#111111] text-sm font-semibold text-[#111111] hover:bg-[#F7F7F7]"
        >
          Track Order
        </Link>
        <Link
          href="/shop"
          className="px-6 py-3 rounded-md bg-[#111111] text-white text-sm font-semibold hover:bg-black"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F7] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <Suspense fallback={<div className="text-center py-12">Loading...</div>}>
          <SuccessInner />
        </Suspense>
      </div>
    </div>
  );
}
