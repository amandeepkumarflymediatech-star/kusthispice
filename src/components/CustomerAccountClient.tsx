"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "./CartContext";
import { swalConfirm, swalError, swalToast } from "@/lib/swal";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

interface ExtendedOrderItem extends OrderItemRecord {
  product_slug?: string | null;
  image_url?: string | null;
  mrp_inr?: number | null;
}

interface ExtendedOrder extends OrderRecord {
  items?: ExtendedOrderItem[];
}

interface CustomerProfile {
  id: number;
  name: string | null;
  email: string;
  phone: string | null;
  googleConnected?: boolean;
  hasPassword?: boolean;
  avatar_url?: string | null;
  default_address: string | null;
  default_city: string | null;
  default_state: string | null;
  default_postal_code: string | null;
  created_at?: string;
}

interface CustomerInquiry {
  id: number;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

type DashTab = "overview" | "orders" | "addresses" | "security" | "inquiries";

const STATUS_STEPS = ["placed", "processing", "shipped", "delivered"] as const;

export function CustomerAccountClient() {
  const router = useRouter();
  const { addItem } = useCart();

  const [tab, setTab] = useState<DashTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);

  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<ExtendedOrder[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);

  // Order filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");

  // Profile / Address save
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (
      !panelRef.current ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, panelRef);
    return () => ctx.revert();
  }, [tab, loading]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.customer) {
          router.replace("/login");
          return;
        }
        setCustomer(data.customer);
        setOrders(data.orders || []);
        setInquiries(data.inquiries || []);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const totalSpent = useMemo(
    () =>
      orders
        .filter((o) => o.fulfillment_status !== "cancelled")
        .reduce((sum, o) => sum + Number(o.total_inr || 0), 0),
    [orders]
  );

  const activeShipments = useMemo(
    () =>
      orders.filter((o) =>
        ["placed", "processing", "shipped"].includes(o.fulfillment_status)
      ).length,
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter !== "all" && o.fulfillment_status !== orderFilter) return false;
      if (!q) return true;
      const itemsText = (o.items || []).map((i) => i.product_name).join(" ").toLowerCase();
      return o.order_number.toLowerCase().includes(q) || itemsText.includes(q);
    });
  }, [orders, orderFilter, orderSearch]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!customer) return;
    setSaving(true);
    setSavedMsg(null);
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(customer),
    });
    setSaving(false);
    if (res.ok) {
      setSavedMsg("Changes saved successfully.");
      await swalToast("Account details saved");
      router.refresh();
    } else {
      await swalError("Save failed", "Could not update your details.");
    }
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();
    setSavingPwd(true);
    setPwdMsg(null);
    try {
      const res = await fetch("/api/auth/password-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdMsg({ ok: false, text: data.error || "Could not update password" });
      } else {
        setPwdMsg({ ok: true, text: data.message });
        setCurrentPassword("");
        setNewPassword("");
        if (customer) setCustomer({ ...customer, hasPassword: true });
        await swalToast("Password updated");
      }
    } finally {
      setSavingPwd(false);
    }
  }

  function handleReorder(order: ExtendedOrder) {
    for (const item of order.items || []) {
      if (!item.variant_id || !item.product_id) continue;
      addItem(
        {
          productId: item.product_id,
          variantId: item.variant_id,
          slug: item.product_slug || "",
          name: item.product_name,
          variantLabel: item.variant_label,
          sku: item.sku,
          price: Number(item.unit_price_inr),
          mrp: Number(item.mrp_inr || item.unit_price_inr),
          imageUrl: item.image_url || "/images/spice-jar-studio.svg",
        },
        item.quantity
      );
    }
  }

  async function handleLogout() {
    const confirmed = await swalConfirm("Sign out of your account?", undefined, "Sign Out");
    if (!confirmed) return;
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (loading || !customer) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-[#666666]">
        Loading your Kusthi Spice dashboard...
      </div>
    );
  }

  const initials = (customer.name || customer.email || "K")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems: Array<{
    id: DashTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "My Orders", icon: Package, badge: orders.length },
    { id: "addresses", label: "Saved Address", icon: MapPin },
    { id: "security", label: "Profile & Security", icon: ShieldCheck },
    { id: "inquiries", label: "Support Inquiries", icon: MessageSquare, badge: inquiries.length },
  ];

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-6">
        {/* Profile Card */}
        <div className="flex items-center gap-3 pb-5 border-b border-[#E5E5E5]">
          {customer.avatar_url ? (
            <img
              src={customer.avatar_url}
              alt={customer.name || "Customer"}
              className="w-11 h-11 rounded-full object-cover border border-[#E5E5E5] shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-[#111111] text-white text-sm font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <div className="font-semibold text-sm text-[#111111] truncate">
              {customer.name || "Customer"}
            </div>
            <div className="text-xs text-[#666666] truncate">{customer.email}</div>
            {customer.googleConnected && (
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[10px] font-semibold text-[#111111]">
                Google Verified
              </span>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1" aria-label="Account Sidebar">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
                setSavedMsg(null);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                tab === item.id
                  ? "bg-[#111111] text-white"
                  : "text-[#333333] hover:bg-[#F7F7F7]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    tab === item.id
                      ? "bg-white text-[#111111]"
                      : "bg-[#F0F0F0] text-[#111111]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="pt-6 mt-6 border-t border-[#E5E5E5] space-y-1.5">
        <Link
          href="/collections/products"
          className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#333333] hover:bg-[#F7F7F7]"
        >
          <ShoppingBag className="w-4 h-4" />
          Browse Spices
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#C65328] hover:bg-[#F7F7F7]"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-[#FAFAFA] min-h-[75vh] border-b border-[#E5E5E5]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10">
        {/* Mobile Dashboard Header Bar */}
        <div className="lg:hidden flex items-center justify-between bg-white border border-[#E5E5E5] rounded-xl px-4 py-3 mb-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg border border-[#E5E5E5] text-[#111111] shrink-0"
              aria-label="Open account menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-sm text-[#111111] truncate">
              {navItems.find((n) => n.id === tab)?.label}
            </span>
          </div>
          <span className="text-xs text-[#666666] truncate max-w-[150px]">
            {customer.email}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 bg-white rounded-2xl border border-[#E5E5E5] p-5 sticky top-24">
            {SidebarContent}
          </aside>

          {/* Mobile Slide-Out Sidebar */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div
                className="fixed inset-0 bg-black/45 backdrop-blur-xs"
                onClick={() => setSidebarOpen(false)}
              />
              <aside className="relative w-72 max-w-[85vw] bg-white h-full p-5 shadow-2xl overflow-y-auto">
                <div className="flex justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close account menu"
                    className="p-1.5 rounded-lg hover:bg-[#F5F5F5]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                {SidebarContent}
              </aside>
            </div>
          )}

          {/* Main Dashboard Content */}
          <div ref={panelRef} className="flex-1 min-w-0 w-full space-y-6">
            {tab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
                    Welcome back, {customer.name || customer.email.split("@")[0]}
                  </h1>
                  <p className="text-sm text-[#666666] mt-1">
                    Manage your orders, delivery addresses, and account security from one place.
                  </p>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total Orders", val: orders.length },
                    { label: "Total Spent", val: `₹${totalSpent.toFixed(0)}` },
                    { label: "Active Shipments", val: activeShipments },
                    { label: "Support Tickets", val: inquiries.length },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-xl border border-[#E5E5E5] p-5"
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                        {kpi.label}
                      </div>
                      <div className="font-serif-display text-3xl font-bold text-[#111111] mt-1">
                        {kpi.val}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Latest Order Spotlight */}
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-display text-xl font-bold text-[#111111]">
                      Latest Order
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab("orders")}
                      className="text-xs font-semibold text-[#111111] underline"
                    >
                      View all orders
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-sm text-[#666666]">
                        You haven&apos;t placed an order yet with {customer.email}.
                      </p>
                      <Link
                        href="/collections/products"
                        className="inline-block px-5 py-2.5 rounded-full bg-[#111111] text-white text-xs font-semibold"
                      >
                        Explore Spices
                      </Link>
                    </div>
                  ) : (
                    <OrderProgressCard
                      order={orders[0]}
                      onReorder={() => handleReorder(orders[0])}
                    />
                  )}
                </div>

                {/* Saved Address Preview */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-[#111111]">
                        Default Delivery Address
                      </h3>
                      <button
                        type="button"
                        onClick={() => setTab("addresses")}
                        className="text-xs underline text-[#666666] hover:text-[#111111]"
                      >
                        Edit
                      </button>
                    </div>
                    {customer.default_address ? (
                      <p className="text-sm text-[#555555] leading-relaxed">
                        {customer.default_address}, {customer.default_city},{" "}
                        {customer.default_state} - {customer.default_postal_code}
                        {customer.phone ? ` · ${customer.phone}` : ""}
                      </p>
                    ) : (
                      <p className="text-sm text-[#666666]">
                        No saved address yet. Add one for faster 1-click checkout.
                      </p>
                    )}
                  </div>

                  <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-[#111111]">
                        Account Security
                      </h3>
                      <button
                        type="button"
                        onClick={() => setTab("security")}
                        className="text-xs underline text-[#666666] hover:text-[#111111]"
                      >
                        Manage
                      </button>
                    </div>
                    <div className="text-sm text-[#555555] space-y-1">
                      <div>
                        Google Sign-In:{" "}
                        <strong className="text-[#111111]">
                          {customer.googleConnected ? "Connected" : "Not linked"}
                        </strong>
                      </div>
                      <div>
                        Password:{" "}
                        <strong className="text-[#111111]">
                          {customer.hasPassword ? "Set" : "Not set (OTP / Google only)"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "orders" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
                    My Orders ({filteredOrders.length})
                  </h1>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search order # or spice..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
                  {["all", "placed", "processing", "shipped", "delivered", "cancelled"].map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderFilter(st)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize border shrink-0 transition-colors ${
                          orderFilter === st
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#E5E5E5] p-12 text-center space-y-3">
                    <Package className="w-10 h-10 text-[#666666] mx-auto" />
                    <p className="text-sm text-[#666666]">
                      No orders matched this filter.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white rounded-xl border border-[#E5E5E5] p-5 sm:p-6"
                      >
                        <OrderProgressCard
                          order={order}
                          onReorder={() => handleReorder(order)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "addresses" && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
                    Saved Delivery Address
                  </h1>
                  <p className="text-sm text-[#666666] mt-1">
                    Automatically pre-filled whenever you visit checkout.
                  </p>
                </div>

                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-8 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        value={customer.phone || ""}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                        PIN Code
                      </label>
                      <input
                        placeholder="400001"
                        value={customer.default_postal_code || ""}
                        onChange={(e) =>
                          setCustomer({
                            ...customer,
                            default_postal_code: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                      Street Address
                    </label>
                    <input
                      value={customer.default_address || ""}
                      onChange={(e) =>
                        setCustomer({ ...customer, default_address: e.target.value })
                      }
                      placeholder="House / Flat, Building, Street"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                        City
                      </label>
                      <input
                        placeholder="City"
                        value={customer.default_city || ""}
                        onChange={(e) =>
                          setCustomer({ ...customer, default_city: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                        State
                      </label>
                      <input
                        placeholder="State"
                        value={customer.default_state || ""}
                        onChange={(e) =>
                          setCustomer({ ...customer, default_state: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {savedMsg && (
                    <p className="text-xs text-[#1A7F4B] flex items-center gap-1.5 font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      {savedMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs sm:text-sm font-bold transition-colors"
                  >
                    {saving ? "Saving..." : "Save Address"}
                  </button>
                </form>
              </div>
            )}

            {tab === "security" && (
              <div className="space-y-6">
                <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
                  Profile &amp; Security
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <form
                    onSubmit={handleSaveProfile}
                    className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4"
                  >
                    <h2 className="font-serif-display text-xl font-bold text-[#111111]">
                      Personal Details
                    </h2>
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                          Full Name
                        </label>
                        <input
                          value={customer.name || ""}
                          onChange={(e) =>
                            setCustomer({ ...customer, name: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-[#666666] mb-1.5">
                          Email Address
                        </label>
                        <input
                          value={customer.email}
                          disabled
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5E5] bg-[#F5F5F5] text-sm text-[#666666]"
                        />
                      </div>
                    </div>
                    {savedMsg && (
                      <p className="text-xs text-[#1A7F4B] flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        {savedMsg}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-6 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white text-xs sm:text-sm font-bold"
                    >
                      {saving ? "Saving..." : "Update Name"}
                    </button>
                  </form>

                  <form
                    onSubmit={handlePasswordSave}
                    className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4"
                  >
                    <h2 className="font-serif-display text-xl font-bold text-[#111111]">
                      {customer.hasPassword ? "Change Password" : "Set Account Password"}
                    </h2>
                    <div className="space-y-3.5">
                      {customer.hasPassword && (
                        <div className="relative">
                          <input
                            type={showCurrentPwd ? "text" : "password"}
                            required
                            placeholder="Current password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPwd((v) => !v)}
                            aria-label="Toggle current password"
                            className="absolute right-3 top-2.5 text-[#777777] hover:text-[#111111]"
                          >
                            {showCurrentPwd ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      )}
                      <div className="relative">
                        <input
                          type={showNewPwd ? "text" : "password"}
                          required
                          minLength={6}
                          placeholder="New password (min 6 characters)"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-sm outline-none focus:border-[#111111] focus:bg-white"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPwd((v) => !v)}
                          aria-label="Toggle new password"
                          className="absolute right-3 top-2.5 text-[#777777] hover:text-[#111111]"
                        >
                          {showNewPwd ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    {pwdMsg && (
                      <p
                        className={`text-xs font-medium ${
                          pwdMsg.ok ? "text-[#1A7F4B]" : "text-[#C65328]"
                        }`}
                      >
                        {pwdMsg.text}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={savingPwd}
                      className="px-6 py-2.5 rounded-full border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      {savingPwd
                        ? "Updating..."
                        : customer.hasPassword
                        ? "Update Password"
                        : "Set Password"}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {tab === "inquiries" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="font-serif-display text-3xl font-bold text-[#111111]">
                    Support Inquiries
                  </h1>
                  <Link
                    href="/contact"
                    className="px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-semibold"
                  >
                    New Inquiry
                  </Link>
                </div>

                {inquiries.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#E5E5E5] p-10 text-center space-y-2">
                    <p className="text-sm text-[#666666]">
                      No inquiries submitted with {customer.email}.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-sm text-[#111111]">
                              {inq.subject}
                            </span>
                            {inq.created_at && (
                              <span className="ml-2 text-[11px] text-[#777777]">
                                {new Date(inq.created_at).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                              inq.status === "replied"
                                ? "bg-[#E7F5EE] text-[#1A7F4B]"
                                : inq.status === "read"
                                ? "bg-[#FFF4E5] text-[#9A5B13]"
                                : "bg-[#F5F5F5] text-[#111111]"
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#555555]">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderProgressCard({
  order,
  onReorder,
}: {
  order: ExtendedOrder;
  onReorder: () => void;
}) {
  const stepIdx = STATUS_STEPS.indexOf(
    order.fulfillment_status as (typeof STATUS_STEPS)[number]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0F0F0]">
        <div>
          <div className="font-bold text-sm text-[#111111]">
            Order #{order.order_number}
          </div>
          <div className="text-xs text-[#666666]">
            Placed on{" "}
            {new Date(order.created_at).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] uppercase">
            Payment: {order.payment_status}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#111111] text-white uppercase">
            {order.fulfillment_status}
          </span>
        </div>
      </div>

      {/* Visual Fulfillment Progress */}
      {order.fulfillment_status !== "cancelled" && (
        <div className="grid grid-cols-4 gap-2 pt-1">
          {STATUS_STEPS.map((st, idx) => {
            const done = stepIdx >= idx;
            return (
              <div key={st} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full ${
                    done ? "bg-[#111111]" : "bg-[#E5E5E5]"
                  }`}
                />
                <div
                  className={`text-[10px] sm:text-xs font-medium capitalize ${
                    done ? "text-[#111111]" : "text-[#888888]"
                  }`}
                >
                  {st}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Items */}
      <div className="space-y-2.5 pt-1">
        {(order.items || []).map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <img
              src={item.image_url || "/images/products/turmeric-powder.jpg"}
              alt={item.product_name}
              className="w-11 h-11 rounded-md object-contain p-0.5 bg-white border border-[#E5E5E5] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-[#111111] truncate">
                {item.product_name}
              </div>
              <div className="text-xs text-[#666666]">
                {item.variant_label} × {item.quantity}
              </div>
            </div>
            <div className="font-semibold text-[#111111]">
              ₹{Number(item.line_total_inr).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F0F0F0]">
        <div className="text-xs text-[#666666] flex items-center gap-1.5">
          <Truck className="w-4 h-4 text-[#111111]" />
          {order.tracking_number
            ? `Tracking: ${order.tracking_number}`
            : `Ship to: ${order.shipping_city}, ${order.shipping_state}`}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onReorder}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#111111] text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reorder
          </button>
          <span className="font-bold text-sm text-[#111111]">
            Total: ₹{Number(order.total_inr).toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
