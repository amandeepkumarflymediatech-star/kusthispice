import React from "react";
import { Clock, Globe2, Mail, PackageCheck, Phone, ShieldCheck } from "lucide-react";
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
        {/* Clean Minimal Header */}
        <section className="bg-[#FAFAFA] border-b border-[#EAEAEA] text-[#111111]">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-9 sm:py-11">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#777777]">
                  <span className="h-px w-6 bg-[#111111]" />
                  Customer Care · Wholesale · Export Desk
                </div>
                <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#111111] leading-tight">
                  Get in Touch With Kusthi Spice
                </h1>
                <p className="text-sm text-[#555555] leading-relaxed">
                  Reach our Chennai packing desk or customer support team for order tracking, HoReCa bulk supply, festive gifting, or Australian retail partnerships.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 text-xs">
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:border-[#111111] border border-[#E5E5E5] px-4 py-2 font-semibold text-[#111111] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#111111]" />
                  {settings.contact_email}
                </a>
                <a
                  href={`tel:${settings.contact_phone}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:border-[#111111] border border-[#E5E5E5] px-4 py-2 font-semibold text-[#111111] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#111111]" />
                  {settings.contact_phone}
                </a>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 font-bold text-white">
                  <Clock className="w-3.5 h-3.5" />
                  Replies within 24 hrs
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Pane Split Contact Workspace */}
        <section className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-8 sm:py-10 space-y-10">
          <ContactFormClient settings={settings} />

          {/* Ruled 3-Column Service SLA Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E5E5E5] rounded-xl bg-[#FAFAFA] overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#E5E5E5]">
            <div className="p-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <PackageCheck className="w-4 h-4 text-[#8A5C2E]" />
                Orders &amp; Dispatch
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Fast Tracking &amp; Support
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Prepaid orders dispatch within 24–48 business hours. Mention your order number (e.g. <strong>#KST-...</strong>) for immediate assistance.
              </p>
            </div>

            <div className="p-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <ShieldCheck className="w-4 h-4 text-[#8A5C2E]" />
                HoReCa &amp; Gifting
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                Bulk Kitchens &amp; Gift Boxes
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Custom quotes for restaurants, caterers, and corporate hampers across all 15 pure ground, crushed, and masala blend SKUs.
              </p>
            </div>

            <div className="p-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <Globe2 className="w-4 h-4 text-[#8A5C2E]" />
                Export &amp; Retail Partners
              </div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                India &amp; Australia Distribution
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Packed at <strong>MEPZ-SEZ Chennai</strong> (FSSAI <strong>12426998000235</strong>) and distributed across Australia via <strong>Melbourne</strong>.
              </p>
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
