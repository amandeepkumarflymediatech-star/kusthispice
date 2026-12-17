import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { StoreShell } from "@/components/StoreShell";
import { getProductBySlug, getProductReviews, getProducts } from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return buildPageMetadata({
    routePath: `/products/${product.slug}`,
    title: product.meta_title || `${product.name} | Kusthi Spice`,
    description: product.meta_description || product.short_description,
    keywords: product.meta_keywords,
    image: product.image_url,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getProductReviews(product.id),
    getProducts({ categorySlug: product.category_slug, limit: 5 }),
  ]);

  const relatedFiltered = related.filter((p) => p.id !== product.id).slice(0, 4);
  const siteUrl = getSiteUrl();
  const defaultVariant =
    product.variants.find((v) => v.is_default === 1) || product.variants[0];

  return (
    <StoreShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: `${siteUrl}${product.image_url}`,
          description: product.short_description || product.description,
          sku: defaultVariant?.sku,
          brand: { "@type": "Brand", name: "Kusthi Spice" },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.rating_avg),
            reviewCount: Math.max(1, product.review_count),
          },
          offers: {
            "@type": "Offer",
            url: `${siteUrl}/products/${product.slug}`,
            priceCurrency: "INR",
            price: Number(defaultVariant?.price_inr || 0),
            availability:
              (defaultVariant?.stock || 0) > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          },
        }}
      />

      <div className="bg-[#FCFAF5] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <nav className="text-xs text-[#766D5D] mb-6 sm:mb-8 flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-[#17382A] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/collections/products"
              className="hover:text-[#17382A] transition-colors"
            >
              Collections
            </Link>
            <span>/</span>
            {product.category_slug && (
              <>
                <Link
                  href={`/collections/${product.category_slug}`}
                  className="hover:text-[#17382A] transition-colors"
                >
                  {product.category_name}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="text-[#17382A] font-semibold">{product.name}</span>
          </nav>

          <ProductDetailClient product={product} initialReviews={reviews} />

          {relatedFiltered.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#E8E1D4]">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A7658]">
                    Curated Pairings
                  </div>
                  <h2 className="font-serif-display text-3xl font-bold text-[#17382A] mt-1">
                    Pair It With
                  </h2>
                </div>
                <Link
                  href="/collections/products"
                  className="text-xs font-bold text-[#17382A] hover:text-[#8A5C2E] underline underline-offset-4"
                >
                  View All Spices →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedFiltered.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
