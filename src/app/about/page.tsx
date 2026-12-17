import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Check,
  Flame,
  Globe2,
  Leaf,
  MapPin,
  Minus,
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

const METRICS = [
  { value: "15", label: "Single-Origin & Blend SKUs", note: "Whole, crushed & pure ground" },
  { value: "< 35°C", label: "Cold-Ground Milling Temp", note: "Preserves natural essential oils" },
  { value: "ISO 22000", label: "& HACCP Certified", note: "FSSAI Lic. 12426998000235" },
  { value: "0%", label: "Fillers, Starch or Dye", note: "100% pure harvest potency" },
];

const CRAFT_STEPS = [
  {
    step: "01",
    icon: Leaf,
    title: "Harvest at Peak Oil",
    detail:
      "Partnering directly with spice estates across Tamil Nadu, Andhra Pradesh, Kerala, Rajasthan, and Sri Lanka at harvest maturity.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Sun-Dry & Clean",
    detail:
      "Natural sun-drying followed by multi-stage gravity cleaning removes stalks, dust, and inert matter prior to roasting.",
  },
  {
    step: "03",
    icon: Flame,
    title: "Slow Roast & Cold Mill",
    detail:
      "Small batches are roasted gently and milled below 35°C so delicate aromatics, curcuminoids, and piperine never scorch.",
  },
  {
    step: "04",
    icon: ShieldCheck,
    title: "Lab Test & Seal Fresh",
    detail:
      "Every batch passes moisture and microbiological testing before sealing directly into airtight 100g and 200g pantry jars.",
  },
];

const ORIGINS = [
  {
    region: "Tamil Nadu & Andhra Pradesh",
    badge: "Southern Spice Belt",
    spices: [
      "Turmeric Powder",
      "Chilli Powder – Mild & Ultra Hot",
      "Sambar Powder",
      "Chettinad & Madras Curry Powders",
    ],
    href: "/collections/traditional-indian-spice-blends",
    note: "High-curcumin turmeric fingers and sun-cured Guntur chillies rich in natural colour and balanced heat.",
  },
  {
    region: "Kerala & Western Ghats",
    badge: "Malabar Estates",
    spices: [
      "Black Pepper Powder",
      "Coarse Ground Black Pepper",
      "Dry Ginger Powder",
    ],
    href: "/collections/crushed-coarse-ground-spices",
    note: "Bold estate peppercorns and pungent sun-dried ginger milled to lock in bright, lingering warmth.",
  },
  {
    region: "Gujarat, Rajasthan & Sri Lanka",
    badge: "Aromatic Seed & Bark Belt",
    spices: [
      "Cumin Powder",
      "Coriander Powder",
      "Fennel Powder",
      "Ceylon Cinnamon Powder",
    ],
    href: "/collections/pure-ground-spices",
    note: "Citrusy coriander, earthy roasted cumin, cool green fennel, and true low-coumarin Ceylon cinnamon.",
  },
];

export default function AboutPage() {
  return (
    <StoreShell>
      <div className="bg-white text-[#111111]">
        {/* Clean Minimal Header */}
        <section className="bg-[#FAFAFA] border-b border-[#EAEAEA] text-[#111111]">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#777777]">
                  <span className="h-px w-6 bg-[#111111]" />
                  The Kusthi Standard · Heritage &amp; Sourcing
                </div>
                <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.06] text-[#111111]">
                  Treat Your Body Like a Temple. Cook With Unfiltered Purity.
                </h1>
                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#555555]">
                  Rooted in the discipline of traditional Indian akhadas—where strength begins with clean, unadulterated nourishment—Kusthi Spice sources single-origin harvests, slow-roasts in small batches, and cold-grinds every spice without fillers or artificial dyes.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href="/collections/products"
                    className="inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-black px-6 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Explore All 15 Spices <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-[#CCCCCC] hover:border-[#111111] bg-white px-6 py-2.5 text-xs font-semibold text-[#111111] transition-colors"
                  >
                    Bulk &amp; Export Desk
                  </Link>
                </div>
              </div>

              {/* Crisp 2x2 Framed Product Mosaic */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                {[
                  { src: "/images/kusthi-logo.png", alt: "Kusthi Spice Emblem", tag: "Heritage Brand" },
                  { src: "/images/products/turmeric-powder.jpg", alt: "Turmeric Powder", tag: "Single Origin" },
                  { src: "/images/products/garam-masala.jpg", alt: "Garam Masala", tag: "Royal Blend" },
                  { src: "/images/products/ceylon-cinnamon-powder.jpg", alt: "Ceylon Cinnamon", tag: "True Alba Grade" },
                ].map((tile) => (
                  <div
                    key={tile.tag}
                    className="group relative rounded-xl border border-[#EAEAEA] bg-white p-3.5 aspect-[4/3.6] flex items-center justify-center overflow-hidden"
                  >
                    <img
                      src={tile.src}
                      alt={tile.alt}
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2 left-2 rounded bg-[#111111] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                      {tile.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Ruled 4-Column Statement Metrics Strip */}
        <section className="border-b border-[#E5E5E5] bg-white">
          <div className="mx-auto max-w-[1380px] grid grid-cols-2 lg:grid-cols-4">
            {METRICS.map((m, idx) => (
              <div
                key={m.label}
                className={`px-4 py-5 sm:px-8 sm:py-6 border-[#E5E5E5] ${
                  idx < 2 ? "border-b lg:border-b-0" : ""
                } ${idx % 2 === 0 ? "border-r" : "lg:border-r"} ${
                  idx === 3 ? "lg:border-r-0" : ""
                }`}
              >
                <div className="font-serif-display text-2xl sm:text-4xl font-bold text-[#111111]">
                  {m.value}
                </div>
                <div className="mt-1 text-xs font-bold text-[#111111]">{m.label}</div>
                <div className="mt-0.5 text-[11px] text-[#666666]">{m.note}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Architectural Comparison: Why Cold-Grinding Matters */}
        <section className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                Why Purity Is Non-Negotiable
              </div>
              <h2 className="font-serif-display text-2xl sm:text-4xl font-bold text-[#111111] leading-tight">
                What Separates Kusthi From Mass-Market Spice Powders
              </h2>
              <p className="text-sm text-[#555555] leading-relaxed">
                Most industrial spice processors prioritize tonnage over aroma—grinding whole harvests in high-RPM steel mills that exceed 80°C and vaporize delicate volatile oils before the powder ever hits the shelf.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border border-[#E5E5E5] rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-[#E5E5E5]">
              <div className="p-6 bg-[#FAFAFA] space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#888888]">
                  Mass-Market Shortcuts
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#666666]">
                  {[
                    "High-heat industrial grinding scorches essential oils",
                    "Mixed harvests of inconsistent age and origin",
                    "Husk, starch fillers, or colour enhancers",
                    "Months in warehouse bins before bagging",
                  ].map((txt) => (
                    <li key={txt} className="flex items-start gap-2">
                      <Minus className="w-4 h-4 text-[#C65328] shrink-0 mt-0.5" />
                      <span>{txt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-white space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                  The Kusthi Craft Standard
                </div>
                <ul className="space-y-2.5 text-xs sm:text-sm text-[#111111] font-medium">
                  {[
                    "Cold-ground below 35°C to lock natural oils inside",
                    "Single-origin harvests directly from trusted growers",
                    "100% pure whole seed/root—zero fillers or dyes",
                    "Sealed immediately in UV-safe jars for pantry freshness",
                  ].map((txt) => (
                    <li key={txt} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
                      <span>{txt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Ruled 4-Step Craft Row */}
        <section className="border-y border-[#E5E5E5] bg-[#FAFAFA]">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                  Four-Stage Method
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mt-0.5">
                  From Harvest Field to Sealed Jar
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#666666]">
                Batch-tracked quality at every stage
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E5E5E5] rounded-xl bg-white overflow-hidden divide-y lg:divide-y-0 sm:divide-x divide-[#E5E5E5]">
              {CRAFT_STEPS.map((item) => (
                <div key={item.step} className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#111111]">
                      <item.icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-[#8A5C2E]">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Single-Origin Harvest Traceability Grid */}
        <section className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 py-10 sm:py-12 space-y-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
              Origin Provenance
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mt-0.5">
              Where Our Spices Grow
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ORIGINS.map((src) => (
              <div
                key={src.region}
                className="rounded-xl border border-[#E5E5E5] bg-white p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                      <MapPin className="w-3.5 h-3.5 text-[#8A5C2E]" />
                      {src.region}
                    </span>
                    <span className="rounded-full bg-[#F5F5F5] px-2.5 py-0.5 text-[10px] font-bold text-[#694822]">
                      {src.badge}
                    </span>
                  </div>
                  <p className="text-xs text-[#555555] leading-relaxed">{src.note}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {src.spices.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-md bg-[#FAFAFA] border border-[#EAEAEA] px-2 py-1 text-[11px] font-medium text-[#222222]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={src.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#8A5C2E] pt-2 border-t border-[#F2F2F2]"
                >
                  Shop Region Harvests <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance, Export & Melbourne Distribution Dossier */}
        <section className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 pb-12 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#E5E5E5] rounded-xl bg-[#FAFAFA] overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#E5E5E5]">
            <div className="p-6 space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <Award className="w-4 h-4 text-[#8A5C2E]" />
                Quality Certifications
              </div>
              <div className="text-sm font-bold text-[#111111]">
                ISO 22000:2013 &amp; HACCP Certified
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                FSSAI Lic. No.: <strong>12426998000235</strong>. Every batch is tested for moisture, oil content, and zero adulteration.
              </p>
            </div>

            <div className="p-6 space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <PackageCheck className="w-4 h-4 text-[#8A5C2E]" />
                Packed &amp; Exported By
              </div>
              <div className="text-sm font-bold text-[#111111]">Venkat Trading Company</div>
              <p className="text-xs text-[#555555] leading-relaxed">
                Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045, Tamil Nadu, India.
              </p>
            </div>

            <div className="p-6 space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111]">
                <Globe2 className="w-4 h-4 text-[#8A5C2E]" />
                Australia Importer &amp; Distributor
              </div>
              <div className="text-sm font-bold text-[#111111]">
                Shan And Venus Industries
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                6/367-399 Princess Hwy, Noble Park, 3174 Melbourne, Australia.
              </p>
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
