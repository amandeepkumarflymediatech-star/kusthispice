import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { StoreShell } from "@/components/StoreShell";
import { getActiveCategories } from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/collections",
    title: "All Spice Collections | Kusthi Spice",
    description:
      "Browse all Kusthi Spice collections: Signature Masalas, Whole Spices, Powdered Essentials, Global Seasonings, Combos, and Herbal Infusions.",
  });
}

export default async function CollectionsIndexPage() {
  const categories = await getActiveCategories();
  const siteUrl = getSiteUrl();

  return (
    <StoreShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
            {
              "@type": "ListItem",
              position: 2,
              name: "Collections",
              item: `${siteUrl}/collections`,
            },
          ],
        }}
      />

      <section className="bg-[#F7F7F7] border-b border-[#E5E5E5] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <nav className="text-xs text-[#666666] flex items-center gap-2">
              <Link href="/" className="hover:text-[#111111]">
                Home
              </Link>
              <span>/</span>
              <span className="text-[#111111] font-medium">Collections</span>
            </nav>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#111111]">
              Collections
            </h1>
            <p className="text-sm sm:text-base text-[#555555] max-w-2xl">
              Explore our single-origin spices, slow-roasted heirloom masalas, chef seasonings, and curated gift sets.
            </p>
          </div>

          <Link
            href="/collections/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111111] hover:bg-black text-white text-sm font-semibold transition-colors shrink-0"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group bg-white rounded-xl border border-[#E5E5E5] overflow-hidden flex flex-col hover:border-[#111111] hover:shadow-lg transition-all"
            >
              <div className="aspect-[4/3] bg-white p-4 overflow-hidden border-b border-[#F0F0F0]">
                <img
                  src={cat.image_url || "/images/products/turmeric-powder.jpg"}
                  alt={cat.name}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif-display text-2xl font-bold text-[#111111] group-hover:underline">
                      {cat.name}
                    </h2>
                    <span className="text-xs font-medium text-[#666666] shrink-0">
                      {cat.product_count ?? 0}{" "}
                      {Number(cat.product_count) === 1 ? "item" : "items"}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-sm text-[#555555] mt-2 line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] pt-2">
                  Explore {cat.name} <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
