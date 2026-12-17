import React from "react";
import { Clock, Globe2, PackageCheck, ShieldCheck } from "lucide-react";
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
      <div className="bg-white text-[#111111]">
        {/* Compact Header */}
        <section className="bg-[#FAFAFA] border-b border-[#EEEEEE] py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                Customer Care, Wholesale &amp; Export Desk
              </div>
              <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#17382A]">
                Contact Kusthi Spice
              </h1>
              <p className="text-sm text-[#555555]">
                Questions about an order, restaurant/HoReCa bulk supply, corporate gifting, or Australian &amp; export retail distribution? Reach our team directly below.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-semibold text-[#17382A]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E5E5] px-3.5 py-1.5">
                <Clock className="w-3.5 h-3.5 text-[#8A5C2E]" />
                Reply within 24 hrs
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#E5E5E5] px-3.5 py-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8A5C2E]" />
                ISO 22000 &amp; HACCP
              </span>
            </div>
          </div>
        </section>

        {/* Main Workspace */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-10">
          <ContactFormClient settings={settings} />

          {/* Detailed Support & Bulk Info Strip */}
          <div className="border-t border-[#EEEEEE] pt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <PackageCheck className="w-4 h-4 text-[#8A5C2E]" />
                Orders &amp; Dispatch
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Order Status &amp; Returns
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                All prepaid orders ship within 24–48 business hours. Include your order number (e.g. <strong>#KST-...</strong>) in your inquiry for priority tracking help.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <ShieldCheck className="w-4 h-4 text-[#8A5C2E]" />
                HoReCa &amp; Wholesale
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Restaurant &amp; Corporate Gifting
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                We supply commercial kitchens, caterers, and festive hamper buyers in 100g jars, 200g jars, and bulk catering packs across all 15 varieties.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <Globe2 className="w-4 h-4 text-[#8A5C2E]" />
                Export &amp; Retail Partners
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                India Export &amp; Australia Hub
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Exported from <strong>MEPZ-SEZ, Chennai</strong> and distributed in Melbourne via <strong>Shan And Venus Industries</strong>. Write to us for regional stockist inquiries.
              </p>
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
