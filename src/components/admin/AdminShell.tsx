"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import {
  BookOpen,
  ExternalLink,
  FolderTree,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Package,
  Settings,
  ShoppingCart,
  SlidersHorizontal,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import type { AdminSessionPayload } from "@/lib/auth";
import { swalConfirm } from "@/lib/swal";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/blog", label: "Blog & Recipes", icon: BookOpen },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/homepage", label: "Homepage Controls", icon: SlidersHorizontal },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/seo", label: "SEO", icon: Globe },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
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
  const mainRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    if (
      !mainRef.current ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const ctx = gsap.context(() => {
      if (mainRef.current) {
        gsap.fromTo(
          mainRef.current,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.36,
            ease: "power2.out",
            clearProps: "transform,opacity",
          }
        );
      }
    }, mainRef);
    return () => ctx.revert();
  }, [pathname]);

  async function logout() {
    const confirmed = await swalConfirm("Sign out of Kusthi Admin?", undefined, "Sign Out");
    if (!confirmed) return;
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) || NAV_ITEMS[0];

  const SidebarInner = (
    <>
      <div>
        <Link
          href="/admin"
          className="flex items-center gap-2.5 pb-2.5 border-b border-white/10"
        >
          <img
            src="/images/kusthi-logo.png"
            alt="Kusthi"
            className="w-9 h-9 object-contain shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="font-serif-display text-base font-bold leading-tight text-white">
              Kusthi Admin
            </div>
            <div className="text-[10px] text-[#9A9A9A] truncate">{admin.email}</div>
          </div>
        </Link>

        <nav className="mt-2.5 space-y-0.5" aria-label="Admin Navigation">
          {NAV_ITEMS.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#CCCCCC] hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon
                  className={`w-3.5 h-3.5 shrink-0 ${active ? "text-[#111111]" : "text-[#9A9A9A]"}`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-2.5 mt-2 border-t border-white/10 space-y-0.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#CCCCCC] hover:bg-white/10 hover:text-white transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#E3B967] shrink-0" />
          View Live Storefront
        </Link>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#FCA5A5] hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex w-60 lg:sticky lg:top-0 lg:h-screen bg-[#0B0B0B] text-white px-3.5 py-3.5 flex-col justify-between shrink-0 border-r border-[#1F1F1F]">
        {SidebarInner}
      </aside>

      {/* Mobile & Tablet Top Header Bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#0B0B0B] text-white px-4 h-14 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="p-2 -ml-1 rounded-lg hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-serif-display text-lg font-bold truncate">
            {activeItem.label}
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E3B967]"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Storefront
        </Link>
      </header>

      {/* Mobile & Tablet Slide-Out Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-68 max-w-[84vw] bg-[#0B0B0B] text-white h-full p-3.5 flex flex-col justify-between overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#CCCCCC] hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarInner}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">
        <div ref={mainRef} className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
