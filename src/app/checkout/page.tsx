import React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getSiteSettings } from "@/lib/queries";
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
  const [settings, sp] = await Promise.all([getSiteSettings(), searchParams]);
  const threshold = Number(settings.free_shipping_threshold || 499);
  const fee = Number(settings.shipping_fee_inr || 49);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      {/* Minimal Distraction-Free Checkout Header */}
      <header className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 h-[72px] grid grid-cols-3 items-center">
          <div />
          <div className="flex justify-center">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/images/kusthi-logo.png"
                alt="Kusthi Spice"
                className="h-14 w-auto object-contain"
              />
            </Link>
          </div>
          <div className="flex justify-end">
            <Link
              href="/shop"
              aria-label="Return to shop"
              className="p-2 rounded-lg text-[#111111] hover:bg-[#F5F5F5] transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <CheckoutClient
          freeShippingThreshold={threshold}
          shippingFee={fee}
          cancelled={sp.cancelled === "1"}
        />
      </main>
    </div>
  );
}
