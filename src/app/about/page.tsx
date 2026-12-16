import React from "react";
import Link from "next/link";
import { Award, Flame, Leaf, ShieldCheck } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/about" });
}

export default function AboutPage() {
  return (
    <StoreShell>
      <section className="bg-[#F7F7F7] text-[#111111] py-16 border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
            Our Heritage &amp; Standards
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold">
            Born From the Akhada. Built for Modern Kitchens.
          </h1>
          <p className="text-base text-[#555555] max-w-2xl mx-auto">
            Kusthi Spice stands for honest, single-origin Indian harvests—milled cold, packed fresh, and lab-tested for natural potency.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex justify-center">
            <img
              src="/images/kusthi-logo.png"
              alt="Kusthi Spice Emblem"
              className="w-56 h-56 object-contain"
            />
          </div>
          <div className="md:col-span-7 space-y-4">
            <h2 className="font-serif-display text-3xl font-bold text-[#111111]">
              Why Purity Is Non-Negotiable
            </h2>
            <p className="text-[#555555] leading-relaxed">
              Commercial spice powders are routinely stripped of essential oils, mixed with husk fillers, and pulverized in hot industrial grinders. Kusthi Spice reverses every shortcut: we source directly from Meghalaya turmeric growers, Kerala pepper estates, and Rajasthan seed farms.
            </p>
            <p className="text-[#555555] leading-relaxed">
              Every jar is small-batch roasted and cold-ground below 35°C so the moment you twist the lid, your kitchen fills with unmistakable farm-fresh aroma.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Leaf, title: "Origin Traceable", text: "Single-harvest sourcing from heirloom regions across India." },
            { icon: Flame, title: "Slow Cast-Iron Roast", text: "Balanced dry roasting before milling unlocks deep flavor." },
            { icon: ShieldCheck, title: "Zero Adulteration", text: "No artificial dyes, no MSG, no flow agents—ever." },
            { icon: Award, title: "Airtight Glass Jars", text: "Reusable UV-safe glass & barrier zip pouches." },
          ].map((item) => (
            <div key={item.title} className="bg-[#FAFAFA] rounded-xl border border-[#E5E5E5] p-6">
              <item.icon className="w-7 h-7 text-[#111111] mb-3" />
              <h3 className="font-serif-display text-xl font-bold text-[#111111]">
                {item.title}
              </h3>
              <p className="text-sm text-[#666666] mt-1.5">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/shop"
            className="inline-block px-8 py-3.5 rounded-full bg-[#111111] hover:bg-black text-white font-semibold text-sm transition-colors"
          >
            Explore Our Spice Reserve
          </Link>
        </div>
      </section>
    </StoreShell>
  );
}
