"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFormHeader } from "./AdminFormHeader";
import { swalError, swalToast } from "@/lib/swal";
import type { Coupon } from "@/lib/types";

interface CouponFormState {
  id: number;
  code: string;
  description: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order_inr: number;
  max_discount_inr: string;
  is_active: boolean;
}

const emptyCoupon: CouponFormState = {
  id: 0,
  code: "",
  description: "",
  discount_type: "percent",
  discount_value: 10,
  min_order_inr: 299,
  max_discount_inr: "",
  is_active: true,
};

export function CouponFormPage({ couponId }: { couponId?: number }) {
  const router = useRouter();
  const isNew = !couponId;
  const [form, setForm] = useState<CouponFormState>(emptyCoupon);
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function loadCoupon() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/marketing");
        const data = await res.json();
        const coupons: Coupon[] = data.coupons || [];
        const c = coupons.find((item) => item.id === couponId);
        if (cancelled) return;
        if (!c) {
          setNotFound(true);
          return;
        }
        setForm({
          id: c.id,
          code: c.code,
          description: c.description || "",
          discount_type: c.discount_type,
          discount_value: Number(c.discount_value),
          min_order_inr: Number(c.min_order_inr),
          max_discount_inr: c.max_discount_inr ? String(c.max_discount_inr) : "",
          is_active: Boolean(c.is_active),
        });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCoupon();
    return () => {
      cancelled = true;
    };
  }, [isNew, couponId]);

  async function saveCoupon(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/marketing", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "coupon",
          id: couponId || 0,
          data: {
            ...form,
            max_discount_inr: form.max_discount_inr
              ? Number(form.max_discount_inr)
              : null,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save coupon", data.error);
        return;
      }
      await swalToast(isNew ? "Coupon created" : "Coupon updated");
      router.push("/admin/coupons");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/coupons"
          backLabel="Back to Coupons"
          title="Edit Coupon"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading coupon...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/coupons"
          backLabel="Back to Coupons"
          title="Coupon Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Coupon #{couponId} could not be found.</p>
          <Link
            href="/admin/coupons"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Coupons
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/coupons"
        backLabel="Back to Coupons"
        title={isNew ? "Create Promo Coupon" : `Edit Coupon: ${form.code}`}
        subtitle="Configure checkout promo codes, percentage or flat INR discounts, and minimum spend."
      />

      <form
        onSubmit={saveCoupon}
        className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">Code *</label>
            <input
              required
              placeholder="e.g. KUSTHI10"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">Type</label>
            <select
              value={form.discount_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  discount_type: e.target.value as "percent" | "flat",
                })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm bg-white"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Discount Value *
            </label>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={form.discount_value}
              onChange={(e) =>
                setForm({ ...form, discount_value: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Min Order (₹)
            </label>
            <input
              type="number"
              placeholder="Min Order"
              value={form.min_order_inr}
              onChange={(e) =>
                setForm({ ...form, min_order_inr: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm sm:col-span-2"
          />
          <input
            type="number"
            placeholder="Max Discount Cap (₹, optional)"
            value={form.max_discount_inr}
            onChange={(e) => setForm({ ...form, max_discount_inr: e.target.value })}
            className="px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          Active Coupon
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Create Coupon" : "Update Coupon"}
          </button>
          <Link
            href="/admin/coupons"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
