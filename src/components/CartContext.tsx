"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/lib/types";

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    item: Omit<CartItem, "quantity">,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  totalMrp: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "kusthi_spice_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (
      incoming: Omit<CartItem, "quantity">,
      quantity = 1,
      openDrawer = true
    ) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.variantId === incoming.variantId);
        if (existing) {
          return prev.map((i) =>
            i.variantId === incoming.variantId
              ? { ...i, quantity: Math.min(50, i.quantity + quantity) }
              : i
          );
        }
        return [...prev, { ...incoming, quantity }];
      });
      if (openDrawer) setIsOpen(true);
    };

    const updateQuantity = (variantId: number, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.variantId !== variantId));
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.variantId === variantId ? { ...i, quantity: Math.min(50, quantity) } : i
        )
      );
    };

    const removeItem = (variantId: number) => {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
    };

    const clearCart = () => setItems([]);

    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = Number(
      items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
    );
    const totalMrp = Number(
      items.reduce((sum, i) => sum + i.mrp * i.quantity, 0).toFixed(2)
    );

    return {
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      itemCount,
      subtotal,
      totalMrp,
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
