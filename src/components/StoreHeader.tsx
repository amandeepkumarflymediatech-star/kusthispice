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
  featuredProducts?: Product[];
  initialCustomer?: { name: string; email: string; avatarUrl?: string | null } | null;
}

const TRENDING_TERMS = ["Turmeric", "Garam Masala", "Ceylon Cinnamon", "Black Pepper", "Chettinad"];

export function StoreHeader({
  settings,
  categories,
  featuredProducts = [],
  initialCustomer = null,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();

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
    const onScroll = () => setScrolled(window.scrollY > 10);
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
      {/* Top Crimson Announcement Strip */}
      {settings.announcement_text && (
        <div className="bg-[#7B1818] text-white">
          <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-10 h-8 flex items-center justify-center text-[11px] font-medium tracking-wide">
            <Link
              href={settings.announcement_href || "/collections/products"}
              className="inline-flex items-center gap-1.5 hover:opacity-85 transition-opacity truncate"
            >
              <span className="truncate">{settings.announcement_text}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </Link>
          </div>
        </div>
      )}

      {/* Clean Minimal White Sticky Navbar */}
      <header
        className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EEEEEE] transition-shadow duration-200 ${
          scrolled ? "shadow-[0_4px_20px_rgba(0,0,0,0.06)]" : ""
        }`}
      >
        <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-10 h-16 sm:h-[70px] grid grid-cols-3 lg:flex items-center justify-between gap-2 lg:gap-6">
          {/* Left Zone: Mobile Menu + Search | Desktop Logo */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-full text-[#111111] hover:bg-[#F5F5F5] active:scale-95 transition-all"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="lg:hidden p-2 rounded-full text-[#111111] hover:bg-[#F5F5F5] active:scale-95 transition-all"
              aria-label="Search spices and recipes"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/"
              className="hidden lg:flex items-center shrink-0 py-1"
              aria-label="Kusthi Spice Home"
            >
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-12 xl:h-14 w-auto object-contain hover:opacity-90 transition-opacity"
              />
            </Link>
          </div>

          {/* Center Zone: Mobile Logo | Desktop Navigation */}
          <div className="flex justify-center lg:hidden">
            <Link href="/" className="flex items-center justify-center py-1">
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </Link>
          </div>

          <nav
            className="hidden lg:flex items-center gap-7 xl:gap-9 text-[13px] font-medium text-[#333333]"
            aria-label="Primary Navigation"
          >
            <Link
              href="/"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#111111] ${
                isActive("/") ? "font-semibold text-[#111111]" : ""
              }`}
            >
              Home
              {isActive("/") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#111111]" />
              )}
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
                className={`relative inline-flex items-center gap-1 py-2 whitespace-nowrap transition-colors hover:text-[#111111] ${
                  isActive("/collections") || isActive("/shop")
                    ? "font-semibold text-[#111111]"
                    : ""
                }`}
              >
                Products
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    productsMenuOpen ? "rotate-180" : ""
                  }`}
                />
                {(isActive("/collections") || isActive("/shop")) && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#111111]" />
                )}
              </Link>

              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full z-50 w-[680px] xl:w-[740px] max-w-[calc(100vw-2rem)] pt-3 transition-all duration-200 ${
                  productsMenuOpen
                    ? "visible translate-y-0 opacity-100"
                    : "invisible -translate-y-1 opacity-0"
                }`}
              >
                <div className="grid grid-cols-12 overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
                  {/* Left: Shop by Category */}
                  <div className="col-span-5 bg-[#FAFAFA] border-r border-[#EEEEEE] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#777777]">
                        Shop by Category
                      </div>
                      <div className="space-y-1">
                        {categories.map((category) => {
                          const catImg =
                            category.image_url && !category.image_url.includes("spice-jar-studio.svg")
                              ? category.image_url
                              : featuredProducts.find((p) => p.category_slug === category.slug)
                                  ?.image_url || "/images/products/turmeric-powder.jpg";
                          return (
                            <Link
                              key={category.id}
                              href={`/collections/${category.slug}`}
                              onClick={() => setProductsMenuOpen(false)}
                              className="group flex items-center gap-3 rounded-xl border border-transparent p-2 transition-all hover:border-[#E5E5E5] hover:bg-white"
                            >
                              <img
                                src={catImg}
                                alt={category.name}
                                className="h-10 w-10 rounded-lg bg-white p-1 object-contain border border-[#EEEEEE] shrink-0"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-semibold text-[#111111]">
                                  {category.name}
                                </span>
                                <span className="mt-0.5 block text-[10px] text-[#777777]">
                                  {category.product_count ?? 0} spices
                                </span>
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#777777] opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    <Link
                      href="/collections/products"
                      onClick={() => setProductsMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl bg-[#111111] hover:bg-black px-3.5 py-2.5 text-xs font-bold text-white transition-colors"
                    >
                      <span>View All Spices</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Right: Featured Spice Cards */}
                  <div className="col-span-7 p-4 space-y-3 bg-white">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#777777]">
                        Popular Picks
                      </span>
                      <Link
                        href="/collections/products"
                        onClick={() => setProductsMenuOpen(false)}
                        className="text-[11px] font-semibold text-[#111111] hover:underline"
                      >
                        Browse all →
                      </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {featuredProducts.slice(0, 4).map((p) => {
                        const basePrice = Number(p.variants[0]?.price_inr || 0);
                        return (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            onClick={() => setProductsMenuOpen(false)}
                            className="group flex items-center gap-3 rounded-xl border border-[#EEEEEE] bg-white p-2.5 transition-all hover:border-[#111111] hover:shadow-xs"
                          >
                            <div className="h-14 w-14 rounded-lg bg-[#FAFAFA] border border-[#F0F0F0] p-1 shrink-0 flex items-center justify-center">
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-semibold text-[#111111] line-clamp-1 group-hover:underline">
                                {p.name}
                              </div>
                              <div className="text-[10px] text-[#777777] truncate mt-0.5">
                                {p.variants[0]?.label || "100g Jar"}
                              </div>
                              <div className="text-xs font-bold text-[#111111] mt-1">
                                ₹{basePrice.toFixed(0)}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/about"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#111111] ${
                isActive("/about") ? "font-semibold text-[#111111]" : ""
              }`}
            >
              About Us
              {isActive("/about") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#111111]" />
              )}
            </Link>

            <Link
              href="/blog"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#111111] ${
                isActive("/blog") ? "font-semibold text-[#111111]" : ""
              }`}
            >
              Kusthi Recipes
              {isActive("/blog") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#111111]" />
              )}
            </Link>

            <Link
              href="/contact"
              className={`relative py-2 whitespace-nowrap transition-colors hover:text-[#111111] ${
                isActive("/contact") ? "font-semibold text-[#111111]" : ""
              }`}
            >
              Contact
              {isActive("/contact") && (
                <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#111111]" />
              )}
            </Link>
          </nav>

          {/* Right Zone: Clean Minimal Icon Strip */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full text-[#111111] hover:bg-[#F5F5F5] transition-colors"
              aria-label="Search spices and recipes"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {customer ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-expanded={accountMenuOpen}
                  aria-label="Account and orders"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#111111] hover:bg-[#F5F5F5] transition-colors"
                >
                  {customer.avatarUrl ? (
                    <img
                      src={customer.avatarUrl}
                      alt={customer.name || "Account"}
                      className="w-6 h-6 rounded-full object-cover border border-[#E5E5E5]"
                    />
                  ) : (
                    <User className="w-[18px] h-[18px]" />
                  )}
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-[#E5E5E5] shadow-xl py-2 z-50">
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
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-[#111111] hover:bg-[#F5F5F5] transition-colors"
              >
                <User className="w-[18px] h-[18px]" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label="Open spice basket"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-[#111111] hover:bg-[#F5F5F5] transition-colors active:scale-95"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111111] text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[86vw] max-w-sm bg-white h-full flex flex-col justify-between overflow-y-auto shadow-2xl border-r border-[#E5E5E5]">
            <div>
              <div className="px-5 py-4 bg-white text-[#111111] flex items-center justify-between border-b border-[#EEEEEE]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/kusthi-logo.png"
                    alt="Kusthi Spice"
                    className="h-10 w-auto object-contain"
                  />
                  <span className="font-serif-display text-lg font-bold text-[#111111]">
                    {settings.site_name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-[#F5F5F5]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 border-b border-[#EEEEEE]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setSearchOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-[#F7F7F7] border border-[#E5E5E5] text-xs text-[#666666] text-left"
                >
                  <Search className="w-4 h-4 text-[#111111]" />
                  <span>Search spices, masalas, recipes...</span>
                </button>
              </div>

              <div className="p-4 space-y-1 text-sm font-medium text-[#111111]">
                {[
                  { label: "Home", href: "/" },
                  { label: "All Products", href: "/collections/products" },
                  { label: "About Us", href: "/about" },
                  { label: "Kusthi Recipes", href: "/blog" },
                  { label: "Track Order", href: "/track-order" },
                  { label: "Contact", href: "/contact" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F5F5F5]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#777777]" />
                  </Link>
                ))}
              </div>

              {categories.length > 0 && (
                <div className="px-4 pb-4 pt-2 border-t border-[#EEEEEE]">
                  <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                    Categories
                  </div>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/collections/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#444444] hover:bg-[#F5F5F5]"
                      >
                        <span>{cat.name}</span>
                        <span className="text-[11px] text-[#888888]">
                          {cat.product_count ?? 0}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#EEEEEE] bg-[#FAFAFA] grid grid-cols-2 gap-2.5">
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
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 px-3 sm:px-4">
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
                placeholder="Search turmeric, garam masala, Ceylon cinnamon..."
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

              {searching && <p className="text-sm text-[#666666]">Searching spices...</p>}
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
