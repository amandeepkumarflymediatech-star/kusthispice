import React from "react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { StoreShell } from "@/components/StoreShell";
import { getProducts, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/checkout",
    title: "Checkout | Kusthi Spice",
    description: "Complete your Kusthi Spice order securely.",
  });
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const [settings, products, sp] = await Promise.all([
    getSiteSettings(),
    getProducts({ limit: 12 }),
    searchParams,
  ]);
  const threshold = Number(settings.free_shipping_threshold || 499);
  const fee = Number(settings.shipping_fee_inr || 49);

  return (
    <StoreShell>
      <div data-gsap-skip className="flex-1 flex flex-col bg-white text-[#111111]">
        <CheckoutClient
          freeShippingThreshold={threshold}
          shippingFee={fee}
          cancelled={sp.cancelled === "1"}
          suggestions={products}
        />
      </div>
    </StoreShell>
  );
}
