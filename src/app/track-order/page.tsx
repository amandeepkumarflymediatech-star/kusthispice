import React from "react";
import { StoreShell } from "@/components/StoreShell";
import { TrackOrderClient } from "@/components/TrackOrderClient";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/track-order",
    title: "Track Your Order | Kusthi Spice",
    description: "Check live shipment and fulfillment status for your Kusthi Spice order.",
  });
}

export default function TrackOrderPage() {
  return (
    <StoreShell>
      <section className="bg-[#F7F7F7] text-[#111111] py-12 border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-serif-display text-4xl font-bold">Track Your Order</h1>
          <p className="text-sm text-[#555555] mt-1">
            Enter your order number and checkout email to view real-time status.
          </p>
        </div>
      </section>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <TrackOrderClient />
      </section>
    </StoreShell>
  );
}
