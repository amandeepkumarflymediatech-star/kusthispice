"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { Category, Product } from "@/lib/types";

type SortKey =
  | "featured"
  | "bestseller"
  | "alpha_asc"
  | "alpha_desc"
  | "price_asc"
  | "price_desc"
  | "newest";

interface Props {
  title: string;
  description?: string | null;
  activeCategorySlug?: string;
  categories: Category[];
  products: Product[];
  initialSearch?: string;
}

export function CollectionCatalogClient({
  activeCategorySlug,
  categories,
  products,
  initialSearch = "",
}: Props) {
  const [showFiltersDesktop, setShowFiltersDesktop] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [searchText, setSearchText] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [outOfStockOnly, setOutOfStockOnly] = useState(false);
  const [selectedHeats, setSelectedHeats] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("featured");

  const getProductBasePrice = (p: Product) => {
    const def = p.variants.find((v) => v.is_default === 1) || p.variants[0];
    return Number(def?.price_inr || 0);
  };

  const isProductInStock = (p: Product) =>
    p.variants.some((v) => Number(v.stock) > 0);

  const inStockCount = useMemo(
    () => products.filter((p) => isProductInStock(p)).length,
    [products]
  );
  const outOfStockCount = products.length - inStockCount;

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const min = minPrice !== "" ? Number(minPrice) : null;
    const max = maxPrice !== "" ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.subtitle || ""} ${p.origin || ""} ${
          p.short_description || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (selectedCategories.length > 0) {
        if (!p.category_slug || !selectedCategories.includes(p.category_slug)) {
          return false;
        }
      }

      if (inStockOnly && !outOfStockOnly && !isProductInStock(p)) return false;
      if (outOfStockOnly && !inStockOnly && isProductInStock(p)) return false;

      if (selectedHeats.length > 0 && !selectedHeats.includes(p.heat_level)) {
        return false;
      }

      const price = getProductBasePrice(p);
      if (min !== null && !Number.isNaN(min) && price < min) return false;
      if (max !== null && !Number.isNaN(max) && price > max) return false;

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "bestseller":
        sorted.sort((a, b) => b.is_bestseller - a.is_bestseller || b.review_count - a.review_count);
        break;
      case "alpha_asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "alpha_desc":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "price_asc":
        sorted.sort((a, b) => getProductBasePrice(a) - getProductBasePrice(b));
        break;
      case "price_desc":
        sorted.sort((a, b) => getProductBasePrice(b) - getProductBasePrice(a));
        break;
      case "newest":
        sorted.sort((a, b) => b.id - a.id);
        break;
      default:
        sorted.sort(
          (a, b) => b.is_featured - a.is_featured || b.is_bestseller - a.is_bestseller
        );
    }
    return sorted;
  }, [
    products,
    searchText,
    selectedCategories,
    inStockOnly,
    outOfStockOnly,
    selectedHeats,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const activeFilterCount =
    selectedCategories.length +
    selectedHeats.length +
    (inStockOnly ? 1 : 0) +
    (outOfStockOnly ? 1 : 0) +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (searchText.trim() ? 1 : 0);

  function resetAll() {
    setSearchText("");
    setSelectedCategories([]);
    setInStockOnly(false);
    setOutOfStockOnly(false);
    setSelectedHeats([]);
    setMinPrice("");
    setMaxPrice("");
  }

  function toggleValue(arr: string[], val: string, setter: (v: string[]) => void) {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  }

  const FiltersPanel = (
    <div className="space-y-5 text-sm">
      {/* Keyword */}
      <div className="pb-4 border-b border-[#E5E5E5]">
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Filter by keyword..."
          className="w-full px-3.5 py-2 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] text-xs text-[#111111] outline-none focus:border-[#111111]"
        />
      </div>

      {/* Availability */}
      <details open className="pb-4 border-b border-[#E5E5E5] group">
        <summary className="flex items-center justify-between font-semibold text-[#111111] cursor-pointer list-none">
          <span>Availability</span>
          <ChevronDown className="w-4 h-4 text-[#666666] group-open:rotate-180 transition-transform" />
        </summary>
        <div className="mt-3 space-y-2 text-xs text-[#444444]">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-[#111111]"
              />
              In stock
            </span>
            <span className="text-[#888888]">({inStockCount})</span>
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={outOfStockOnly}
                onChange={(e) => setOutOfStockOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-[#111111]"
              />
              Out of stock
            </span>
            <span className="text-[#888888]">({outOfStockCount})</span>
          </label>
        </div>
      </details>

      {/* Price Range */}
      <details open className="pb-4 border-b border-[#E5E5E5] group">
        <summary className="flex items-center justify-between font-semibold text-[#111111] cursor-pointer list-none">
          <span>Price (INR)</span>
          <ChevronDown className="w-4 h-4 text-[#666666] group-open:rotate-180 transition-transform" />
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="relative">
            <span className="absolute left-2.5 top-2 text-xs text-[#666666]">₹</span>
            <input
              type="number"
              min={0}
              placeholder="From"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full pl-6 pr-2 py-1.5 rounded-md border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
          <div className="relative">
            <span className="absolute left-2.5 top-2 text-xs text-[#666666]">₹</span>
            <input
              type="number"
              min={0}
              placeholder="To"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full pl-6 pr-2 py-1.5 rounded-md border border-[#E5E5E5] bg-white text-xs outline-none focus:border-[#111111]"
            />
          </div>
        </div>
      </details>

      {/* Product Type / Categories (when viewing All Products) */}
      {!activeCategorySlug && categories.length > 0 && (
        <details open className="pb-4 border-b border-[#E5E5E5] group">
          <summary className="flex items-center justify-between font-semibold text-[#111111] cursor-pointer list-none">
            <span>Product type</span>
            <ChevronDown className="w-4 h-4 text-[#666666] group-open:rotate-180 transition-transform" />
          </summary>
          <div className="mt-3 space-y-2 text-xs text-[#444444]">
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.slug)}
                    onChange={() =>
                      toggleValue(selectedCategories, cat.slug, setSelectedCategories)
                    }
                    className="w-4 h-4 rounded accent-[#111111]"
                  />
                  {cat.name}
                </span>
                <span className="text-[#888888]">({cat.product_count ?? 0})</span>
              </label>
            ))}
          </div>
        </details>
      )}

      {/* Heat Level */}
      <details open className="pb-4 border-b border-[#E5E5E5] group">
        <summary className="flex items-center justify-between font-semibold text-[#111111] cursor-pointer list-none">
          <span>Spice Heat</span>
          <ChevronDown className="w-4 h-4 text-[#666666] group-open:rotate-180 transition-transform" />
        </summary>
        <div className="mt-3 space-y-2 text-xs text-[#444444]">
          {[
            ["none", "Aromatic / Zero Heat"],
            ["mild", "Mild"],
            ["medium", "Medium"],
            ["hot", "Hot"],
          ].map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedHeats.includes(val)}
                onChange={() => toggleValue(selectedHeats, val, setSelectedHeats)}
                className="w-4 h-4 rounded accent-[#111111]"
              />
              {label}
            </label>
          ))}
        </div>
      </details>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="w-full py-2 rounded-lg border border-[#111111] text-xs font-semibold text-[#111111] hover:bg-[#F7F7F7]"
        >
          Clear all filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div>
     

      {/* Toolbar & Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Top Filter + Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filter {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <button
              type="button"
              onClick={() => setShowFiltersDesktop((v) => !v)}
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5E5E5] bg-white hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showFiltersDesktop ? "Hide filters" : "Show filters"}
            </button>

            <span className="text-xs sm:text-sm text-[#666666]">
              <strong className="text-[#111111]">{filteredProducts.length}</strong>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="collection-sort" className="text-xs text-[#666666] hidden sm:inline">
              Sort by:
            </label>
            <select
              id="collection-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="px-3 py-2 rounded-lg border border-[#E5E5E5] bg-white text-xs sm:text-sm font-medium text-[#111111] outline-none focus:border-[#111111]"
            >
              <option value="featured">Featured</option>
              <option value="bestseller">Best selling</option>
              <option value="alpha_asc">Alphabetically, A-Z</option>
              <option value="alpha_desc">Alphabetically, Z-A</option>
              <option value="price_asc">Price, low to high</option>
              <option value="price_desc">Price, high to low</option>
              <option value="newest">Date, new to old</option>
            </select>
          </div>
        </div>

        {/* Main Sidebar + Product Grid */}
        <div className="flex gap-8 items-start">
          {showFiltersDesktop && (
            <aside className="hidden lg:block w-60 shrink-0 sticky top-24">
              {FiltersPanel}
            </aside>
          )}

          <div className="flex-1 min-w-0">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#FAFAFA] rounded-xl border border-[#E5E5E5] p-12 text-center space-y-3">
                <p className="font-serif-display text-2xl font-bold text-[#111111]">
                  No products match those filters
                </p>
                <p className="text-sm text-[#666666]">
                  Try removing one or more filters to view all spices.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="px-6 py-2.5 rounded-full bg-[#111111] text-white text-xs font-semibold"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div
                className={`grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 ${
                  showFiltersDesktop ? "xl:grid-cols-3" : "xl:grid-cols-4"
                }`}
              >
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-white h-full flex flex-col justify-between p-5 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E5E5E5]">
                <span className="font-bold text-base text-[#111111]">Filter</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#F5F5F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FiltersPanel}
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-lg bg-[#111111] text-white text-sm font-semibold"
            >
              Show {filteredProducts.length} products
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
