import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Globe2,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/about" });
}

const PROCESS_STEPS = [
  {
    step: "01",
    icon: Leaf,
    title: "Single-Origin Harvesting",
    detail:
      "We partner directly with trusted spice growers across Erode, Guntur, Kerala, Rajasthan, and Sri Lanka—selecting high-oil, peak-season harvests.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Sun-Dried & Hand-Cleaned",
    detail:
      "Whole roots, pods, seeds, and chillies are sun-dried naturally and multi-stage cleaned to remove stems, dust, and impurities before milling.",
  },
  {
    step: "03",
    icon: Flame,
    title: "Slow Roasting & Cold Milling",
    detail:
      "Small batches are roasted gently and cold-ground below 35°C so delicate volatile essential oils, vivid natural colour, and aroma remain intact.",
  },
  {
    step: "04",
    icon: ShieldCheck,
    title: "Lab Tested & Airtight Sealed",
    detail:
      "Every batch passes ISO 22000:2013 & HACCP quality checks with zero fillers, zero starch, and zero synthetic dyes, then seals straight into 100g/200g jars.",
  },
];

const SOURCE_ORIGINS = [
  {
    region: "Tamil Nadu & Andhra Pradesh",
    spices: "Turmeric Powder, Chilli Powder (Mild & Ultra Hot), Sambar Powder, Chettinad & Madras Curry Blends",
    note: "High-curcumin turmeric fingers and sun-ripened red chillies packed with natural capsaicin.",
  },
  {
    region: "Kerala & Western Ghats",
    spices: "Black Pepper Powder, Coarse Ground Black Pepper, Dry Ginger Powder",
    note: "Bold Tellicherry/Malabar peppercorns and aromatic dry ginger rich in piperine and zingiberene.",
  },
  {
    region: "Gujarat, Rajasthan & Sri Lanka",
    spices: "Cumin Powder, Coriander Powder, Fennel Powder, Ceylon Cinnamon Powder",
    note: "Sweet-citrus coriander, earthy cumin seeds, cool green fennel, and true ultra-low-coumarin Ceylon cinnamon.",
  },
];

export default function AboutPage() {
  return (
    <StoreShell>
      <div className="bg-white text-[#111111]">
        {/* Compact Hero Header */}
        <section className="bg-[#FAFAFA] border-b border-[#EEEEEE] py-8 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                  Our Heritage, Sourcing &amp; Quality Standards
                </div>
                <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#17382A] leading-[1.08]">
                  Treat Your Body Like a Temple. Start With Pure Spice.
                </h1>
                <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                  Inspired by ancient Indian culinary wisdom and the discipline of the Kushti akhada, Kusthi Spice crafts unadulterated single-origin powders, coarse-ground seasonings, and traditional heritage blends.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
                {[
                  ["15+", "Pure Spice SKUs"],
                  ["< 35°C", "Cold-Ground Milling"],
                  ["ISO 22000", "& HACCP Certified"],
                  ["0%", "Fillers or Added Colour"],
                ].map(([num, label]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[#E5E5E5] bg-white px-4 py-2.5"
                  >
                    <div className="text-lg font-bold text-[#17382A] leading-tight">{num}</div>
                    <div className="text-[11px] text-[#666666]">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Story & Visual Showcase */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-10">
          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] p-4 flex items-center justify-center">
                <img
                  src="/images/kusthi-logo.png"
                  alt="Kusthi Spice Emblem"
                  className="w-36 h-36 object-contain"
                />
              </div>
              <div className="rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] p-3 flex items-center justify-center">
                <img
                  src="/images/products/turmeric-powder.jpg"
                  alt="Kusthi Turmeric Powder"
                  className="w-36 h-36 object-contain"
                />
              </div>
              <div className="rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] p-3 flex items-center justify-center">
                <img
                  src="/images/products/garam-masala.jpg"
                  alt="Kusthi Garam Masala"
                  className="w-36 h-36 object-contain"
                />
              </div>
              <div className="rounded-xl bg-[#FAFAFA] border border-[#EAEAEA] p-3 flex items-center justify-center">
                <img
                  src="/images/products/chettinad-curry-powder.jpg"
                  alt="Kusthi Chettinad Curry Powder"
                  className="w-36 h-36 object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E]">
                Why Purity Matters
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#17382A]">
                Zero Shortcuts. Whole-Seed Potency in Every Pinch.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#4A4A4A] leading-relaxed">
                Mass-market spice powders are frequently milled at high industrial speeds that scorch natural aromatics, or diluted with husk, starch, and synthetic colour. At <strong>Kusthi Spice</strong>, we reverse every shortcut: we buy whole sun-cured harvests directly from India&apos;s finest growing belts, slow-roast in measured batches, and cold-grind carefully to protect essential oils.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-sm text-[#222222]">
                {[
                  "100% Pure Whole Spices & Heritage Blends",
                  "No Artificial Flavours, Preservatives or Colours",
                  "Hygienically Packed in Reusable Airtight Jars",
                  "Batch-Tracked Freshness & Consistent Heat Profiles",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#17382A] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4-Step Craft Process */}
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E]">
                Farm to Kitchen Craft
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#17382A] mt-0.5">
                How Every Kusthi Jar Is Made
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <item.icon className="w-5 h-5 text-[#17382A]" />
                    <span className="text-xs font-bold text-[#8A5C2E]">{item.step}</span>
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#17382A]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Sourcing Belt Detail */}
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A5C2E]">
                Origin Traceability
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#17382A] mt-0.5">
                Our Single-Origin Harvest Regions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SOURCE_ORIGINS.map((src) => (
                <div
                  key={src.region}
                  className="rounded-xl border border-[#E5E5E5] bg-white p-5 space-y-2"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#17382A]">
                    <MapPin className="w-3.5 h-3.5 text-[#8A5C2E]" />
                    {src.region}
                  </div>
                  <div className="text-xs font-semibold text-[#333333]">{src.spices}</div>
                  <p className="text-xs text-[#666666] leading-relaxed">{src.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications, Packing & Export Footprint */}
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <Award className="w-4 h-4 text-[#8A5C2E]" />
                Quality Certifications
              </div>
              <p className="text-sm font-semibold text-[#111111]">
                ISO 22000:2013 &amp; HACCP Certified Facility
              </p>
              <p className="text-xs text-[#555555] leading-relaxed">
                FSSAI Lic. No.: <strong>12426998000235</strong>. Every batch undergoes strict moisture, microbiological, and purity verification.
              </p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <PackageCheck className="w-4 h-4 text-[#8A5C2E]" />
                Packed &amp; Exported By
              </div>
              <p className="text-sm font-semibold text-[#111111]">Venkat Trading Company</p>
              <p className="text-xs text-[#555555] leading-relaxed">
                Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045, Tamil Nadu, India.
              </p>
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#17382A]">
                <Globe2 className="w-4 h-4 text-[#8A5C2E]" />
                International Distribution
              </div>
              <p className="text-sm font-semibold text-[#111111]">
                Shan And Venus Industries (Australia)
              </p>
              <p className="text-xs text-[#555555] leading-relaxed">
                6/367-399 Princess Hwy, Noble Park, 3174 Melbourne, Australia. Available for domestic &amp; global retail partners.
              </p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#17382A] text-white px-6 py-6 sm:px-8">
            <div>
              <h3 className="font-serif-display text-2xl font-bold text-[#F4D99B]">
                Experience Pure Aroma in Your Kitchen
              </h3>
              <p className="text-xs sm:text-sm text-white/80 mt-1">
                Explore all 15 single-origin powders, crushed chillies, and heritage masalas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/collections/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#E3B967] hover:bg-[#F0CE84] px-6 py-2.5 text-xs font-bold text-[#17382A] transition-colors"
              >
                Shop All Spices <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 hover:border-white px-6 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Bulk &amp; Export Inquiries
              </Link>
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
