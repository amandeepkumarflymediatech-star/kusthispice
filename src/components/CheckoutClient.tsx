"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, Plus, Search, ShoppingBag } from "lucide-react";
import { useCart } from "./CartContext";
import type { Product } from "@/lib/types";

const INDIAN_STATES = [
  "Maharashtra",
  "Delhi",
  "Karnataka",
  "Gujarat",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Rajasthan",
  "West Bengal",
  "Kerala",
  "Punjab",
  "Haryana",
  "Madhya Pradesh",
  "Bihar",
  "Other",
];

export function CheckoutClient({
  freeShippingThreshold,
  shippingFee,
  cancelled,
  suggestions = [],
}: {
  freeShippingThreshold: number;
  shippingFee: number;
  cancelled?: boolean;
  suggestions?: Product[];
}) {
  const { items, subtotal, addItem } = useCart();

  const [email, setEmail] = useState("");
  const [emailOffers, setEmailOffers] = useState(true);
  const [country, setCountry] = useState("India");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [apartment, setApartment] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [pinCode, setPinCode] = useState("");
  const [phone, setPhone] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [textOffers, setTextOffers] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "cod">("stripe");
  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState("");
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    description: string;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.customer) return;
        const c = data.customer;
        setSignedInEmail(c.email);
        setEmail((prev) => prev || c.email || "");
        if (c.name) {
          const parts = String(c.name).trim().split(/\s+/);
          setFirstName((prev) => prev || parts[0] || "");
          setLastName((prev) => prev || parts.slice(1).join(" ") || "");
        }
        if (c.phone) setPhone((prev) => prev || c.phone);
        if (c.default_address) setAddress((prev) => prev || c.default_address);
        if (c.default_city) setCity((prev) => prev || c.default_city);
        if (c.default_state) setStateName((prev) => prev || c.default_state);
        if (c.default_postal_code) setPinCode((prev) => prev || c.default_postal_code);
      })
      .catch(() => {});
  }, []);

  const addressEntered = Boolean(address.trim() && city.trim() && pinCode.trim());
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping =
    items.length === 0 ? 0 : discountedSubtotal >= freeShippingThreshold ? 0 : shippingFee;
  const grandTotal = discountedSubtotal + shipping;
  const estimatedTaxIncluded = Number(((grandTotal * 5) / 105).toFixed(2));

  async function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    setCouponError(null);
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), subtotal }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAppliedCoupon(null);
      setCouponError(data.error || "Invalid discount code");
    } else {
      setAppliedCoupon(data);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setCheckoutError(null);

    if (emailOffers && email.trim()) {
      fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: `${firstName} ${lastName}`.trim() || undefined,
        }),
      }).catch(() => {});
    }

    const combinedAddress = [address.trim(), apartment.trim(), company.trim()]
      .filter(Boolean)
      .join(", ");

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          shippingAddress: combinedAddress,
          shippingCity: city.trim(),
          shippingState: stateName,
          shippingPostalCode: pinCode.trim(),
          shippingCountry: country,
          couponCode: appliedCoupon?.code || null,
          paymentMethod,
          notes:
            !billingSame && billingAddress.trim()
              ? `Billing address: ${billingAddress.trim()}`
              : null,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || "Checkout failed");
        setSubmitting(false);
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setCheckoutError("Network error while creating checkout.");
      setSubmitting(false);
    }
  }

  const recommendedProducts = useMemo(() => {
    const cartProductIds = new Set(items.map((i) => i.productId));
    return suggestions
      .filter((p) => !cartProductIds.has(p.id) && p.variants && p.variants.length > 0)
      .slice(0, 4);
  }, [items, suggestions]);

  function addSuggestedProduct(product: Product) {
    const v =
      product.variants.find((item) => item.is_default === 1) || product.variants[0];
    if (!v) return;
    addItem(
      {
        productId: product.id,
        variantId: v.id,
        slug: product.slug,
        name: product.name,
        variantLabel: v.label,
        sku: v.sku,
        price: Number(v.price_inr),
        mrp: Number(v.mrp_inr),
        imageUrl: product.image_url,
      },
      1,
      false
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-5xl mx-auto my-12 px-4 sm:px-8 space-y-12">
        <div className="max-w-lg mx-auto text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#F5F5F5] mx-auto flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-[#666666]" />
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
            Your cart is empty
          </h1>
          <p className="text-sm text-[#666666]">
            Add pure spices or masala blends to your cart before checking out.
          </p>
          <Link
            href="/collections/products"
            className="inline-block px-7 py-3 rounded-md bg-[#111111] text-white text-sm font-semibold hover:bg-black"
          >
            Continue shopping
          </Link>
        </div>

        {recommendedProducts.length > 0 && (
          <div className="pt-8 border-t border-[#E5E5E5] space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E]">
                  Recommended for Your Pantry
                </p>
                <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#111111]">
                  Popular Kusthi Spices
                </h2>
              </div>
              <Link
                href="/collections/products"
                className="text-xs font-bold text-[#111111] hover:text-[#8A5C2E] underline underline-offset-4"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recommendedProducts.map((p) => {
                const v =
                  p.variants.find((item) => item.is_default === 1) || p.variants[0];
                if (!v) return null;
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E5E5E5] bg-white p-3.5 flex flex-col justify-between space-y-3"
                  >
                    <Link href={`/products/${p.slug}`} className="block space-y-2.5 group">
                      <div className="aspect-square rounded-lg bg-white overflow-hidden flex items-center justify-center">
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[#111111] line-clamp-1">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-[#666666]">{v.label}</div>
                      </div>
                    </Link>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F0F0F0]">
                      <span className="text-xs sm:text-sm font-bold text-[#111111]">
                        ₹{Number(v.price_inr).toFixed(0)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addSuggestedProduct(p)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#111111] hover:bg-black px-3 py-1.5 text-[11px] font-bold text-white transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  const OrderSummaryBody = (
    <div className="space-y-5">
      {/* Items */}
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.variantId} className="flex items-center gap-3.5">
            <div className="relative w-16 h-16 rounded-lg border border-[#E5E5E5] bg-white p-1 shrink-0">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-contain"
              />
              <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1.5 rounded-full bg-[#666666] text-white text-[11px] font-semibold flex items-center justify-center">
                {item.quantity}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-[#111111] leading-snug">
                {item.name}
              </div>
              <div className="text-xs text-[#666666] mt-0.5">{item.variantLabel}</div>
            </div>
            <div className="text-sm font-medium text-[#111111] shrink-0">
              ₹{(item.price * item.quantity).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {/* Discount code */}
      <div>
        <div className="flex gap-2.5">
          <input
            type="text"
            placeholder="Discount code or gift card"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
            className="flex-1 px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111]"
          />
          <button
            type="button"
            onClick={handleApplyCoupon}
            disabled={!couponInput.trim()}
            className={`px-5 py-3 rounded-md text-sm font-medium border transition-colors ${
              couponInput.trim()
                ? "bg-[#111111] text-white border-[#111111] hover:bg-black"
                : "bg-[#EDEDED] text-[#737373] border-[#D9D9D9]"
            }`}
          >
            Apply
          </button>
        </div>
        {couponError && <p className="text-xs text-[#C65328] mt-1.5">{couponError}</p>}
        {appliedCoupon && (
          <p className="text-xs text-[#1A7F4B] mt-1.5 font-medium">
            Applied <strong>{appliedCoupon.code}</strong> (-₹{appliedCoupon.discount.toFixed(2)})
          </p>
        )}
      </div>

      {/* Totals */}
      <div className="space-y-2.5 pt-2 border-t border-[#E5E5E5] text-sm">
        <div className="flex items-center justify-between text-[#333333]">
          <span>Subtotal</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between text-[#1A7F4B]">
            <span>Discount ({appliedCoupon?.code})</span>
            <span>-₹{discount.toFixed(2)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-[#333333]">
          <span className="inline-flex items-center gap-1">
            Shipping
            <HelpCircle className="w-3.5 h-3.5 text-[#737373]" />
          </span>
          <span className={!addressEntered ? "text-xs text-[#737373]" : ""}>
            {!addressEntered
              ? "Enter shipping address"
              : shipping === 0
              ? "FREE"
              : `₹${shipping.toFixed(2)}`}
          </span>
        </div>

        <div className="pt-3 border-t border-[#E5E5E5]">
          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold text-[#111111]">Total</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-[#666666]">INR</span>
              <span className="text-xl font-bold text-[#111111]">
                ₹{grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
          <div className="text-xs text-[#666666] mt-0.5">
            Including ₹{estimatedTaxIncluded.toFixed(2)} in taxes
          </div>
        </div>
      </div>

      {/* Product Suggestions Upsell */}
      {recommendedProducts.length > 0 && (
        <div className="pt-5 border-t border-[#E5E5E5] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#111111]">
                Frequently Paired Spices
              </h3>
              {subtotal < freeShippingThreshold ? (
                <p className="text-[11px] text-[#8A5C2E] font-medium mt-0.5">
                  Add ₹{Math.max(0, freeShippingThreshold - subtotal).toFixed(0)} more to unlock free shipping
                </p>
              ) : (
                <p className="text-[11px] text-[#666666] mt-0.5">
                  Complete your kitchen rack with 1 click
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {recommendedProducts.slice(0, 3).map((p) => {
              const v =
                p.variants.find((item) => item.is_default === 1) || p.variants[0];
              if (!v) return null;
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl border border-[#E5E5E5] bg-white p-2.5"
                >
                  <Link
                    href={`/products/${p.slug}`}
                    className="w-12 h-12 rounded-lg bg-white overflow-hidden shrink-0 flex items-center justify-center"
                  >
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${p.slug}`}
                      className="block text-xs font-bold text-[#111111] hover:text-[#8A5C2E] truncate"
                    >
                      {p.name}
                    </Link>
                    <div className="text-[11px] text-[#666666] flex items-center gap-1.5 mt-0.5">
                      <span>{v.label}</span>
                      <span>·</span>
                      <span className="font-bold text-[#111111]">
                        ₹{Number(v.price_inr).toFixed(0)}
                      </span>
                      {Number(v.mrp_inr) > Number(v.price_inr) && (
                        <span className="line-through text-[#999999]">
                          ₹{Number(v.mrp_inr).toFixed(0)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSuggestedProduct(p)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#111111] hover:bg-black px-3 py-1.5 text-[11px] font-bold text-white transition-colors"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      {/* Mobile Collapsible Order Summary */}
      <div className="lg:hidden bg-[#F5F5F5] border-b border-[#E5E5E5]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((o) => !o)}
          className="w-full px-4 py-4 flex items-center justify-between text-sm"
        >
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
            {mobileSummaryOpen ? "Hide order summary" : "Show order summary"}
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                mobileSummaryOpen ? "rotate-180" : ""
              }`}
            />
          </span>
          <span className="text-base font-bold text-[#111111]">
            ₹{grandTotal.toFixed(2)}
          </span>
        </button>
        {mobileSummaryOpen && (
          <div className="px-4 pb-6 pt-2 border-t border-[#E5E5E5]">
            {OrderSummaryBody}
          </div>
        )}
      </div>

      {/* Main Desktop Split Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left White Form Column */}
        <div className="lg:col-span-7 bg-white flex justify-end">
          <form
            onSubmit={handleSubmit}
            className="w-full lg:max-w-[610px] px-4 sm:px-8 lg:px-10 py-8 sm:py-10 space-y-7"
          >
            {cancelled && (
              <div className="p-3.5 rounded-md bg-[#FFF4E5] border border-[#F0C36D] text-xs text-[#664D03]">
                Payment was cancelled. You can review your details and try again below.
              </div>
            )}

            {/* Contact */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#111111]">Contact</h2>
                {signedInEmail ? (
                  <Link
                    href="/account"
                    className="text-xs underline text-[#333333] hover:text-black"
                  >
                    Orders
                  </Link>
                ) : (
                  <Link
                    href="/login?redirect=/checkout"
                    className="text-xs underline text-[#333333] hover:text-black"
                  >
                    Sign in
                  </Link>
                )}
              </div>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full px-3.5 py-3 pr-10 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
                <HelpCircle className="w-4 h-4 text-[#737373] absolute right-3.5 top-3.5" />
              </div>
              <label className="flex items-center gap-2.5 text-sm text-[#333333] cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailOffers}
                  onChange={(e) => setEmailOffers(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#111111]"
                />
                <span>Email me with news and offers</span>
              </label>
            </section>

            {/* Delivery */}
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-[#111111]">Delivery</h2>

              <div className="relative rounded-md border border-[#D9D9D9] bg-white px-3.5 pt-5 pb-2 focus-within:border-[#111111] focus-within:ring-1 focus-within:ring-[#111111]">
                <label className="absolute top-1.5 left-3.5 text-[11px] text-[#737373]">
                  Country/Region
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#111111] outline-none"
                >
                  <option value="India">India</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
                <input
                  type="text"
                  required
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              <input
                type="text"
                placeholder="Company (optional)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
              />

              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-3 pr-10 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
                <Search className="w-4 h-4 text-[#737373] absolute right-3.5 top-3.5" />
              </div>

              <input
                type="text"
                placeholder="Apartment, suite, etc. (optional)"
                value={apartment}
                onChange={(e) => setApartment(e.target.value)}
                className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />

                <div className="relative rounded-md border border-[#D9D9D9] bg-white px-3.5 pt-5 pb-2 focus-within:border-[#111111] focus-within:ring-1 focus-within:ring-[#111111]">
                  <label className="absolute top-1.5 left-3.5 text-[11px] text-[#737373]">
                    State
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full bg-transparent text-sm text-[#111111] outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  required
                  placeholder="PIN code"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
              </div>

              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-3 pr-10 rounded-md border border-[#D9D9D9] bg-white text-sm text-[#111111] placeholder:text-[#737373] outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111]"
                />
                <HelpCircle className="w-4 h-4 text-[#737373] absolute right-3.5 top-3.5" />
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2.5 text-sm text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveInfo}
                    onChange={(e) => setSaveInfo(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#111111]"
                  />
                  <span>Save this information for next time</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={textOffers}
                    onChange={(e) => setTextOffers(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#111111]"
                  />
                  <span>Text me with news and offers</span>
                </label>
              </div>
            </section>

            {/* Shipping method */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#111111]">Shipping method</h2>
              {!addressEntered ? (
                <div className="rounded-md bg-[#F5F5F5] px-4 py-3.5 text-sm text-[#737373] text-center">
                  Enter your shipping address to view available shipping methods.
                </div>
              ) : (
                <div className="rounded-md border border-[#111111] bg-[#F7F7F7] px-4 py-3.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-[#111111]">
                    Standard Pan-India Delivery
                  </span>
                  <span className="font-semibold text-[#111111]">
                    {shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>
              )}
            </section>

            {/* Payment */}
            <section className="space-y-3">
              <div>
                <h2 className="text-xl font-bold text-[#111111]">Payment</h2>
                <p className="text-xs text-[#666666] mt-0.5">
                  All transactions are secure and encrypted.
                </p>
              </div>

              <div className="rounded-md border border-[#D9D9D9] overflow-hidden divide-y divide-[#D9D9D9]">
                {/* Stripe Option */}
                <div>
                  <label
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                      paymentMethod === "stripe" ? "bg-[#F4F4F4]" : "bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === "stripe"}
                        onChange={() => setPaymentMethod("stripe")}
                        className="w-4 h-4 accent-[#111111]"
                      />
                      <span className="text-sm font-medium text-[#111111]">
                        Stripe Secure Checkout (Cards, UPI, Wallets)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="px-1.5 py-0.5 rounded bg-[#1A1F71] text-white text-[9px] font-bold">
                        VISA
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#EB001B] text-white text-[9px] font-bold">
                        MC
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#006FCF] text-white text-[9px] font-bold">
                        AMEX
                      </span>
                    </div>
                  </label>
                  {paymentMethod === "stripe" && (
                    <div className="px-6 py-4 bg-[#FAFAFA] border-t border-[#E5E5E5] text-xs text-[#555555] text-center">
                      You&apos;ll be redirected to Stripe to complete your purchase securely.
                    </div>
                  )}
                </div>

                {/* COD Option */}
                <label
                  className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                    paymentMethod === "cod" ? "bg-[#F4F4F4]" : "bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="w-4 h-4 accent-[#111111]"
                  />
                  <span className="text-sm font-medium text-[#111111]">
                    Cash on Delivery (COD)
                  </span>
                </label>
              </div>
            </section>

            {/* Billing address */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#111111]">Billing address</h2>
              <div className="rounded-md border border-[#D9D9D9] overflow-hidden divide-y divide-[#D9D9D9]">
                <label
                  className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer ${
                    billingSame ? "bg-[#F4F4F4]" : "bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="billingSame"
                    checked={billingSame}
                    onChange={() => setBillingSame(true)}
                    className="w-4 h-4 accent-[#111111]"
                  />
                  <span className="text-sm font-medium text-[#111111]">
                    Same as shipping address
                  </span>
                </label>
                <div>
                  <label
                    className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer ${
                      !billingSame ? "bg-[#F4F4F4]" : "bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="billingSame"
                      checked={!billingSame}
                      onChange={() => setBillingSame(false)}
                      className="w-4 h-4 accent-[#111111]"
                    />
                    <span className="text-sm font-medium text-[#111111]">
                      Use a different billing address
                    </span>
                  </label>
                  {!billingSame && (
                    <div className="p-4 bg-[#FAFAFA] border-t border-[#E5E5E5]">
                      <input
                        type="text"
                        required
                        placeholder="Full billing address, city, state, PIN"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#D9D9D9] bg-white text-sm outline-none focus:border-[#111111]"
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {checkoutError && (
              <div className="p-3.5 rounded-md bg-[#FCECE7] border border-[#F5C2B3] text-[#A82412] text-sm">
                {checkoutError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-md bg-[#000000] hover:bg-[#1E1E1E] text-white font-semibold text-base transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Processing..."
                : paymentMethod === "stripe"
                ? "Pay now"
                : "Complete order"}
            </button>

            <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap gap-5 text-xs text-[#666666] underline">
              <Link href="/about">Terms and policies</Link>
              <Link href="/contact">Contact support</Link>
            </div>
          </form>
        </div>

        {/* Right Tinted Summary Column (Desktop) */}
        <aside className="hidden lg:block lg:col-span-5 bg-[#F5F5F5] border-l border-[#E5E5E5]">
          <div className="sticky top-28 max-w-[460px] px-10 py-10">
            {OrderSummaryBody}
          </div>
        </aside>
      </div>
    </div>
  );
}
