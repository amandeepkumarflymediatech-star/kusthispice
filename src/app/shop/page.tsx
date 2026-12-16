import React from "react";
import { CollectionCatalogClient } from "@/components/CollectionCatalogClient";
import { StoreShell } from "@/components/StoreShell";
import { getActiveCategories, getProducts } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/shop" });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const [categories, products] = await Promise.all([
    getActiveCategories(),
    getProducts(),
  ]);

  return (
    <StoreShell>
      <CollectionCatalogClient
        title="All Products"
        description="Explore our full range of cold-ground single-origin spices, slow-roasted masalas, gourmet sprinklers, and curated pantry boxes."
        categories={categories}
        products={products}
        initialSearch={sp.q || ""}
      />
    </StoreShell>
  );
}
