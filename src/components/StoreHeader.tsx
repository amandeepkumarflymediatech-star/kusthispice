"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart } from "./CartContext";
import type { BlogPost, Category, Product, SiteSettingsMap } from "@/lib/types";

interface Props {
  settings: SiteSettingsMap;
  categories: Category[];
  initialCustomer?: { name: string; email: string; avatarUrl?: string | null } | null;
}

const TRENDING_TERMS = ["Turmeric", "Garam Masala", "Malai Tikka", "Black Pepper", "Biryani"];

export function StoreHeader({ settings, categories, initialCustomer = null }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, subtotal, openCart } = useCart();

  const [customer, setCustomer] = useState(initialCustomer);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{
    products: Product[];
    posts: BlogPost[];
  }>({ products: [], posts: [] });
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setCustomer(initialCustomer);
  }, [initialCustomer]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProductsMenuOpen(false);
    setSearchOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setProductsMenuOpen(false);
        setSearchOpen(false);
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults({ products: [], posts: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        setSearchResults({
          products: data.products || [],
          posts: data.posts || [],
        });
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleCustomerSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    setCustomer(null);
    setAccountMenuOpen(false);
    router.refresh();
  }

  return (
    <>
      {/* Minimal Announcement Bar */}
      {settings.announcement_text && (
        <div className="bg-[#102A20] text-[#F8F1E2] border-b border-[#D9B56C]/20">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-center lg:justify-between gap-4 text-[11px] sm:text-xs">
            <Link
              href={settings.announcement_href || "/shop"}
              className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity font-medium tracking-wide truncate"
            >
              <span className="truncate">{settings.announcement_text}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </Link>

          </div>
        </div>
      )}

      {/* Main sticky storefront navigation */}
      <header
        className={`sticky top-0 z-40 bg-[#FCFAF5]/95 backdrop-blur-md transition-shadow duration-200 border-b border-[#E5DCC9] ${
          scrolled ? "shadow-sm" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 grid grid-cols-3 lg:flex items-center justify-between gap-2 lg:gap-6">
          {/* Left Zone: Mobile Menu + Search | Desktop Logo */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#111111] hover:bg-[#F5F5F5] active:scale-95 transition-all"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#111111] hover:bg-[#F5F5F5] active:scale-95 transition-all"
              aria-label="Search spices and recipes"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/"
              className="hidden lg:flex items-center gap-3 group shrink-0 py-1"
              aria-label="Kusthi Spice Home"
            >
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-14 xl:h-16 w-auto object-contain group-hover:scale-105 transition-transform"
              />
            </Link>
          </div>

          {/* Center Zone: Mobile Centered Crest | Desktop Nav */}
          <div className="flex justify-center lg:hidden">
            <Link href="/" className="flex items-center justify-center group py-1">
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </Link>
          </div>

          <nav
            className="hidden lg:flex items-center gap-6 xl:gap-8 text-[13.5px] font-medium text-[#405443]"
            aria-label="Primary Navigation"
          >
            <Link href="/" className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#8A5C2E] ${isActive("/") ? "font-semibold text-[#17382A]" : ""}`}>
              Home
              {isActive("/") && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A77A3F]" />}
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setProductsMenuOpen(true)}
              onMouseLeave={() => setProductsMenuOpen(false)}
              onFocus={() => setProductsMenuOpen(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setProductsMenuOpen(false);
                }
              }}
            >
              <Link
                href="/collections/products"
                aria-haspopup="true"
                aria-expanded={productsMenuOpen}
                className={`relative inline-flex items-center gap-1.5 py-2 whitespace-nowrap transition-colors hover:text-[#8A5C2E] ${isActive("/collections") || isActive("/shop") ? "font-semibold text-[#17382A]" : ""}`}
              >
                Products
                <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${productsMenuOpen ? "rotate-180" : ""}`} />
                {(isActive("/collections") || isActive("/shop")) && <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A77A3F]" />}
              </Link>
              <div className={`absolute left-0 top-full z-50 w-72 pt-3 transition-all duration-200 ${productsMenuOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
                <div className="overflow-hidden rounded-xl border border-[#E5DCC9] bg-[#FFFEFA] p-2 shadow-[0_18px_45px_rgba(23,56,42,.16)]">
                  <Link
                    href="/collections/products"
                    onClick={() => setProductsMenuOpen(false)}
                    className="mb-1 flex items-center justify-between rounded-lg bg-[#F5F0E5] px-3 py-3 text-xs font-bold uppercase tracking-[.12em] text-[#17382A] transition-colors hover:bg-[#E9DFC9]"
                  >
                    Shop all products <ArrowRight className="h-4 w-4 text-[#8A5C2E]" />
                  </Link>
                  <div className="max-h-80 overflow-y-auto">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/collections/${category.slug}`}
                        onClick={() => setProductsMenuOpen(false)}
                        className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F5F0E5]"
                      >
                        <img src={category.image_url || "/images/products/turmeric-powder.jpg"} alt="" className="h-10 w-10 rounded-full bg-white p-0.5 object-contain" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-[#294333] group-hover:text-[#8A5C2E]">{category.name}</span>
                          <span className="mt-0.5 block text-[10px] text-[#817765]">{category.product_count ?? 0} products</span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#B49A6A] opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/about"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#8A5C2E] ${
                isActive("/about") ? "text-[#17382A] font-semibold" : ""
              }`}
            >
              About Us
              {isActive("/about") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A77A3F]" />
              )}
            </Link>

            <Link
              href="/contact"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#8A5C2E] ${
                isActive("/contact") ? "text-[#17382A] font-semibold" : ""
              }`}
            >
              Contact
              {isActive("/contact") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#A77A3F]" />
              )}
            </Link>
          </nav>

          {/* Right Zone: Search Pill, User Account, Cart */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] hover:border-[#111111] text-xs text-[#666666] transition-colors"
              aria-label="Search spices and recipes"
            >
              <Search className="w-4 h-4 text-[#111111]" />
              <span className="hidden xl:inline">Search spices...</span>
            </button>

            {customer ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Account and orders"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full border border-[#E5E5E5] bg-white hover:border-[#111111] text-xs font-medium text-[#111111] transition-colors"
                >
                  {customer.avatarUrl ? (
                    <img
                      src={customer.avatarUrl}
                      alt={customer.name || "Account"}
                      className="w-5 h-5 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <User className="w-4 h-4 shrink-0" />
                  )}
                  <span className="hidden md:inline max-w-[110px] truncate">
                    {customer.name || "Account"}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 hidden md:inline" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-[#E5E5E5] shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#F0F0F0]">
                      <div className="text-xs font-semibold text-[#111111] truncate">
                        {customer.name || "Customer"}
                      </div>
                      <div className="text-[11px] text-[#666666] truncate">
                        {customer.email}
                      </div>
                    </div>
                    <Link
                      href="/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#111111] hover:bg-[#F7F7F7]"
                    >
                      <Package className="w-4 h-4 text-[#666666]" />
                      Orders
                    </Link>
                    <Link
                      href="/account"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#111111] hover:bg-[#F7F7F7]"
                    >
                      <User className="w-4 h-4 text-[#666666]" />
                      Profile &amp; Address
                    </Link>
                    <button
                      type="button"
                      onClick={handleCustomerSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#C65328] hover:bg-[#F7F7F7] border-t border-[#F0F0F0] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                aria-label="Sign in or create account"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full border border-[#E5E5E5] bg-white hover:border-[#111111] text-xs font-medium text-[#111111] transition-colors"
              >
                <User className="w-4 h-4 shrink-0" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label="Open spice basket"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full bg-[#111111] text-white text-xs sm:text-sm font-medium hover:bg-black transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">
                {itemCount > 0 && subtotal > 0 ? `₹${subtotal.toFixed(0)}` : ""}
              </span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-[#111111] text-[11px] font-bold">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[86vw] max-w-sm bg-white h-full flex flex-col justify-between overflow-y-auto shadow-2xl border-r border-[#E5E5E5]">
            <div>
              <div className="px-5 py-4 bg-white text-[#111111] flex items-center justify-between border-b border-[#E5E5E5]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/kusthi-logo.png"
                    alt="Kusthi Spice"
                    className="h-11 w-auto object-contain"
                  />
                  <span className="font-serif-display text-lg font-bold text-[#111111]">
                    Kusthi Spice
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-[#F5F5F5]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Quick Search */}
              <div className="p-4 border-b border-[#E5E5E5]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#F7F7F7] border border-[#E5E5E5] text-xs text-[#666666] text-left"
                >
                  <Search className="w-4 h-4 text-[#111111]" />
                  <span>Search turmeric, masalas, recipes...</span>
                </button>
              </div>

              <div className="p-4 space-y-1 text-sm font-medium text-[#17382A]">
                {[
                  { label: "Home", href: "/" },
                  { label: "Products", href: "/collections/products" },
                  { label: "About Us", href: "/about" },
                  { label: "Contact", href: "/contact" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-3 transition-colors hover:bg-[#F5F0E5]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#8A5C2E]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-[#E5E5E5] bg-[#FAFAFA] grid grid-cols-2 gap-2.5">
              {customer ? (
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111]"
                >
                  <Package className="w-3.5 h-3.5" />
                  Orders
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111]"
                >
                  <User className="w-3.5 h-3.5" />
                  Sign in
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openCart();
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#111111] text-white text-xs font-semibold"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Cart ({itemCount})
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Live Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-3 sm:px-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-[#E5E5E5] overflow-hidden">
            <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E5E5E5]">
              <Search className="w-5 h-5 text-[#111111] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Lakadong turmeric, garam masala, malai tikka..."
                className="flex-1 text-sm sm:text-base outline-none bg-transparent text-[#111111]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs font-medium text-[#666666] hover:text-[#111111]"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F5F5F5]"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-5">
              {!searchQuery && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#666666] mb-2.5">
                    Trending Searches
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {TRENDING_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3.5 py-1.5 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] hover:border-[#111111] text-xs font-medium text-[#111111] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searching && (
                <p className="text-sm text-[#666666]">Searching spices...</p>
              )}
              {!searching &&
                searchQuery &&
                searchResults.products.length === 0 &&
                searchResults.posts.length === 0 && (
                  <p className="text-sm text-[#666666]">
                    No spices or recipes matched &ldquo;{searchQuery}&rdquo;.
                  </p>
                )}

              {searchResults.products.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-2">
                    Spices &amp; Blends
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {searchResults.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 p-2.5 rounded-lg border border-[#E5E5E5] hover:border-[#111111] transition-colors"
                      >
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="w-12 h-12 rounded-md object-contain p-0.5 bg-white"
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#111111] truncate">
                            {p.name}
                          </div>
                          <div className="text-xs text-[#666666]">
                            From ₹{Number(p.variants[0]?.price_inr || 0).toFixed(0)}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {searchResults.posts.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-2">
                    Recipes &amp; Stories
                  </div>
                  <div className="space-y-2">
                    {searchResults.posts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="block p-3 rounded-lg bg-[#F7F7F7] hover:bg-[#EFEFEF] transition-colors"
                      >
                        <div className="text-sm font-semibold text-[#111111]">
                          {post.title}
                        </div>
                        <div className="text-xs text-[#666666] mt-0.5 line-clamp-1">
                          {post.excerpt}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
