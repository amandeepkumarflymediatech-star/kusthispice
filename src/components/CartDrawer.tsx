"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "./CartContext";

export function CartDrawer({ freeShippingThreshold = 499 }: { freeShippingThreshold?: number }) {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, totalMrp } =
    useCart();

  if (!isOpen) return null;

  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const savings = Math.max(0, totalMrp - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={closeCart}
      />
      <aside className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-[#E5E5E5]">
        <div className="px-6 py-5 bg-white text-[#111111] border-b border-[#E5E5E5] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#111111]" />
            <h2 className="font-serif-display text-xl font-bold">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-1.5 rounded-lg hover:bg-[#F5F5F5] transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping threshold progress */}
        <div className="px-6 py-3 bg-[#F7F7F7] border-b border-[#E5E5E5]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#111111]">
            <Truck className="w-4 h-4 text-[#111111] shrink-0" />
            {remaining === 0 ? (
              <span>You unlocked FREE Pan-India Shipping!</span>
            ) : (
              <span>
                Add <strong>₹{remaining.toFixed(0)}</strong> more for FREE Pan-India Shipping
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#E5E5E5] rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-[#111111] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F7F7F7] mx-auto flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#666666]" />
              </div>
              <p className="font-serif-display text-2xl text-[#111111]">
                Your cart is empty
              </p>
              <p className="text-sm text-[#666666]">
                Explore single-origin turmeric, royal masalas, and chef seasonings.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="inline-block px-6 py-3 rounded-full btn-primary text-sm font-semibold"
              >
                Explore Spices
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-4 bg-white p-3.5 rounded-xl border border-[#E5E5E5]"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-contain p-1 bg-white border border-[#F0F0F0] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="font-semibold text-sm text-[#111111] hover:underline line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="text-[#888888] hover:text-[#C65328] p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-xs text-[#666666] mt-0.5">{item.variantLabel}</div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#E5E5E5] rounded-full bg-[#FAFAFA]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="p-1.5 hover:text-[#111111]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="p-1.5 hover:text-[#111111]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm text-[#111111]">
                        ₹{(item.price * item.quantity).toFixed(0)}
                      </div>
                      {item.mrp > item.price && (
                        <div className="text-[11px] line-through text-[#888888]">
                          ₹{(item.mrp * item.quantity).toFixed(0)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-[#FAFAFA] border-t border-[#E5E5E5] space-y-3">
            {savings > 0 && (
              <div className="flex items-center justify-between text-xs font-semibold text-[#1A7F4B]">
                <span>MRP Savings</span>
                <span>-₹{savings.toFixed(0)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-base font-bold text-[#111111]">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(0)}</span>
            </div>
            <p className="text-xs text-[#666666]">
              Taxes and discount codes applied at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full text-center py-3.5 rounded-lg bg-[#111111] hover:bg-black text-white font-semibold text-sm tracking-wide transition-colors"
            >
              Check out · ₹{subtotal.toFixed(0)}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
