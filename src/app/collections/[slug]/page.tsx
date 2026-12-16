import React from "react";
import { notFound } from "next/navigation";
import { CollectionCatalogClient } from "@/components/CollectionCatalogClient";
import { JsonLd } from "@/components/JsonLd";
import { StoreShell } from "@/components/StoreShell";
import { getActiveCategories, getCategoryBySlug, getProducts } from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "products") {
    return buildPageMetadata({
      routePath: "/collections/products",
      title: "All Products | Kusthi Spice",
      description:
        "Browse all single-origin Indian spices, heritage masalas, gourmet seasonings, and curated gift combos.",
    });
  }
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return buildPageMetadata({
    routePath: `/collections/${category.slug}`,
    title: category.meta_title || `${category.name} | Kusthi Spice`,
    description: category.meta_description || category.description,
    image: category.image_url,
  });
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const isAllProducts = slug === "products";

  const [category, products, allCategories] = await Promise.all([
    isAllProducts ? Promise.resolve(null) : getCategoryBySlug(slug),
    isAllProducts ? getProducts() : getProducts({ categorySlug: slug }),
    getActiveCategories(),
  ]);

  if (!isAllProducts && !category) notFound();

  const title = isAllProducts ? "All Products" : category!.name;
  const description = isAllProducts
    ? "Explore our full range of cold-ground single-origin spices, slow-roasted masalas, gourmet sprinklers, and curated pantry boxes."
    : category!.description;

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
              name: title,
              item: `${siteUrl}/collections/${slug}`,
            },
          ],
        }}
      />

      <CollectionCatalogClient
        title={title}
        description={description}
        activeCategorySlug={isAllProducts ? undefined : slug}
        categories={allCategories}
        products={products}
      />
    </StoreShell>
  );
}
