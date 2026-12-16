"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Package,
  Settings,
  ShoppingCart,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";
import type { OrderRecord } from "@/lib/types";
import { AdminBlogTab } from "./admin/AdminBlogTab";
import { AdminOrdersTab } from "./admin/AdminOrdersTab";
import { AdminPagination, usePagination } from "./admin/AdminPagination";
import { AdminProductsTab } from "./admin/AdminProductsTab";
import { AdminSettingsTab } from "./admin/AdminSettingsTab";

type Tab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "blog"
  | "marketing"
  | "messages"
  | "settings";

export function AdminDashboardClient({ admin }: { admin: AdminSessionPayload }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<{
    kpis?: {
      total_revenue: number;
      total_orders: number;
      paid_orders: number;
      active_products: number;
      published_blogs: number;
      subscribers: number;
      unread_messages: number;
    };
    recentOrders?: OrderRecord[];
    health?: {
      db: { ok: boolean; error?: string };
      stripeConfigured: boolean;
      smtpConfigured: boolean;
    };
  }>({});

  useEffect(() => {
    if (tab !== "overview") return;
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then(setOverview)
      .catch(() => {});
  }, [tab]);

  const recentOrdersPager = usePagination(overview.recentOrders || [], 5);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const navItems: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "blog", label: "Blog & Recipes", icon: BookOpen },
    { id: "marketing", label: "Banners & Coupons", icon: Megaphone },
    { id: "messages", label: "Messages & Subs", icon: Mail },
    { id: "settings", label: "Site & SEO", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-[#0B1F14] text-[#FAF7F0] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-white/10">
            <img
              src="/images/kusthi-logo.png"
              alt="Kusthi"
              className="w-10 h-10 rounded-full bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="font-serif-display text-lg font-bold text-[#D4A24C]">
                Kusthi Admin
              </div>
              <div className="text-[11px] text-[#9FB1A6] truncate">{admin.email}</div>
            </div>
          </div>

          <nav className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors text-left ${
                  tab === item.id
                    ? "bg-[#143322] text-[#D4A24C] border border-[#D4A24C]/40"
                    : "text-[#DCE5DF] hover:bg-white/5"
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 mt-6 border-t border-white/10 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-[#DCE5DF] hover:bg-white/5"
          >
            <ExternalLink className="w-4 h-4 text-[#D4A24C] shrink-0" />
            View Live Storefront
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs text-[#FFB8A3] hover:bg-white/5"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-6 lg:p-10">
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="font-serif-display text-3xl font-bold text-[#143322]">
                Storefront Command Center
              </h1>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <span
                  className={`px-3 py-1 rounded-full ${
                    overview.health?.db.ok
                      ? "bg-[#E7F5EE] text-[#143322]"
                      : "bg-[#FCECE7] text-[#A82412]"
                  }`}
                >
                  MySQL: {overview.health?.db.ok ? "Connected" : "Offline"}
                </span>
                <span
                  className={`px-3 py-1 rounded-full ${
                    overview.health?.stripeConfigured
                      ? "bg-[#E7F5EE] text-[#143322]"
                      : "bg-[#FFF4E5] text-[#7A5311]"
                  }`}
                >
                  Stripe: {overview.health?.stripeConfigured ? "Configured" : "Add Key in .env"}
                </span>
                <span
                  className={`px-3 py-1 rounded-full ${
                    overview.health?.smtpConfigured
                      ? "bg-[#E7F5EE] text-[#143322]"
                      : "bg-[#FFF4E5] text-[#7A5311]"
                  }`}
                >
                  Nodemailer: {overview.health?.smtpConfigured ? "Configured" : "Preview Mode"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Paid Revenue", val: `₹${Number(overview.kpis?.total_revenue || 0).toFixed(0)}` },
                { label: "Total Orders", val: overview.kpis?.total_orders ?? 0 },
                { label: "Active Spices", val: overview.kpis?.active_products ?? 0 },
                { label: "Published Blogs", val: overview.kpis?.published_blogs ?? 0 },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl border border-[#E4DCCB] p-5"
                >
                  <div className="text-xs font-semibold text-[#5A665E] uppercase">
                    {card.label}
                  </div>
                  <div className="font-serif-display text-3xl font-bold text-[#143322] mt-1">
                    {card.val}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#E4DCCB] overflow-hidden">
              <div className="p-6 pb-4">
                <h2 className="font-serif-display text-xl font-bold text-[#143322]">
                  Recent Orders
                </h2>
              </div>
              {(overview.recentOrders || []).length === 0 ? (
                <p className="px-6 pb-6 text-sm text-[#5A665E]">No orders recorded yet.</p>
              ) : (
                <>
                  <div className="px-6 divide-y divide-[#F2ECE0]">
                    {recentOrdersPager.pagedItems.map((o) => (
                      <div key={o.id} className="py-3 flex justify-between text-sm">
                        <span>
                          <strong>#{o.order_number}</strong> · {o.customer_name}
                        </span>
                        <span className="font-semibold">
                          ₹{Number(o.total_inr).toFixed(0)} ({o.payment_status})
                        </span>
                      </div>
                    ))}
                  </div>
                  <AdminPagination
                    page={recentOrdersPager.page}
                    totalPages={recentOrdersPager.totalPages}
                    totalItems={recentOrdersPager.totalItems}
                    pageSize={recentOrdersPager.pageSize}
                    onPageChange={recentOrdersPager.setPage}
                    onPageSizeChange={recentOrdersPager.setPageSize}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {tab === "products" && <AdminProductsTab />}
        {tab === "categories" && <AdminSettingsTab mode="categories" />}
        {tab === "orders" && <AdminOrdersTab />}
        {tab === "blog" && <AdminBlogTab />}
        {tab === "marketing" && <AdminSettingsTab mode="marketing" />}
        {tab === "messages" && <AdminSettingsTab mode="messages" />}
        {tab === "settings" && <AdminSettingsTab mode="settings" />}
      </main>
    </div>
  );
}
