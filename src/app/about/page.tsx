import React from "react";
import { StoreShell } from "@/components/StoreShell";
import { AboutStoryClient } from "@/components/AboutStoryClient";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/about",
    title: "Our Story & 3-Generation Spice Heritage | Kusthi Spice",
    description:
      "Over 80–90 years of spice craftsmanship from 1930s Singapore (K.S. Maniam Brothers) to Australia. Discover our family legacy, commitment against food fraud, Pehlwan & Karalakattai philosophy, and 100% filler-free purity promise.",
  });
}

export default function AboutPage() {
  return (
    <StoreShell>
      <AboutStoryClient />
    </StoreShell>
  );
}
