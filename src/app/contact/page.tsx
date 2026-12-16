import React from "react";
import { ContactFormClient } from "@/components/ContactFormClient";
import { StoreShell } from "@/components/StoreShell";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/contact" });
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <StoreShell>
      <section className="bg-[#F7F7F7] text-[#111111] py-12 border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
            Customer Care &amp; Partnerships
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold mt-1">
            Contact Kusthi Spice
          </h1>
          <p className="text-sm text-[#555555] mt-2">
            Questions about orders, corporate gifting boxes, or restaurant bulk supplies? Write to us below.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ContactFormClient settings={settings} />
      </section>
    </StoreShell>
  );
}
