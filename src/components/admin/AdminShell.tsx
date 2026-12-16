"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { swalConfirm } from "@/lib/swal";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/blog", label: "Blog & Recipes", icon: BookOpen },
  { href: "/admin/marketing", label: "Banners & Coupons", icon: Megaphone },
  { href: "/admin/messages", label: "Messages & Subs", icon: Mail },
  { href: "/admin/settings", label: "Site & SEO", icon: Settings },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminSessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    const confirmed = await swalConfirm("Sign out of Kusthi Admin?", undefined, "Sign Out");
    if (!confirmed) return;
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-[#0B1F14] text-[#FAF7F0] p-5 flex flex-col justify-between shrink-0">
        <div>
          <Link
            href="/admin"
            className="flex items-center gap-3 pb-6 border-b border-white/10"
          >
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
          </Link>

          <nav className="mt-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#143322] text-[#D4A24C] border border-[#D4A24C]/40"
                      : "text-[#DCE5DF] hover:bg-white/5"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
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

      <main className="flex-1 min-w-0 p-6 lg:p-10">{children}</main>
    </div>
  );
}
