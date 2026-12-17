import React from "react";
import Link from "next/link";
import { Award, Flame, Leaf, ShieldCheck, Star } from "lucide-react";
import { HeroCarousel } from "@/components/HeroCarousel";
import { HomeCatalogTabs } from "@/components/HomeCatalogTabs";
import { JsonLd } from "@/components/JsonLd";
import { MidPromoBanner } from "@/components/MidPromoBanner";
import { ProductCard } from "@/components/ProductCard";
import { StoreShell } from "@/components/StoreShell";
import {
  getActiveBanners,
  getActiveCategories,
  getActiveTestimonials,
  getProducts,
  getPublishedBlogs,
  getSiteSettings,
} from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/" });
}

const container = "mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12";

const TRUST_BADGES = [
  { icon: ShieldCheck, title: "ISO 22000", sub: "Certified" },
  { icon: Award, title: "HACCP", sub: "Food Safety" },
  { icon: Leaf, title: "100% Pure", sub: "No Fillers" },
  { icon: Flame, title: "Cold-Ground", sub: "Small Batch" },
  { icon: ShieldCheck, title: "FSSAI", sub: "Lab Tested" },
  { icon: Leaf, title: "Single-Origin", sub: "Direct Farms" },
];

export default async function HomePage() {
  const [settings, heroBanners, promoBanners, categories, allProducts, blogs, testimonials] =
    await Promise.all([
      getSiteSettings(),
      getActiveBanners("hero"),
      getActiveBanners("promo"),
      getActiveCategories(),
      getProducts({ limit: 50 }),
      getPublishedBlogs({ limit: 3 }),
      getActiveTestimonials(),
    ]);

  const fallbackBanners = heroBanners.length
    ? heroBanners
    : [
        {
          id: 1,
          title: "Pure Strength. Unfiltered Spice.",
          subtitle:
            "Handpicked, sun-dried & cold-ground single-origin Indian spices crafted with zero fillers or artificial colours.",
          badge: "Single-Origin Indian Harvests",
          cta_label: "Order Now",
          cta_href: "/collections/products",
          secondary_cta_label: "Explore All Spices",
          secondary_cta_href: "/collections/products",
          image_url: "/images/products/turmeric-powder.jpg",
          sort_order: 1,
          is_active: 1,
        },
      ];

  const pureGroundCat = categories.find((c) =>
    c.slug.includes("pure") || c.name.toLowerCase().includes("pure ground")
  );
  const crushedCat = categories.find((c) =>
    c.slug.includes("crushed") || c.name.toLowerCase().includes("crushed")
  );
  const blendsCat = categories.find((c) =>
    c.slug.includes("blend") || c.name.toLowerCase().includes("blend")
  );

  const pureGroundProducts = pureGroundCat
    ? allProducts.filter((p) => p.category_slug === pureGroundCat.slug).slice(0, 8)
    : allProducts.slice(0, 8);

  const crushedProducts = crushedCat
    ? allProducts.filter((p) => p.category_slug === crushedCat.slug).slice(0, 4)
    : [];

  const blendProducts = blendsCat
    ? allProducts.filter((p) => p.category_slug === blendsCat.slug).slice(0, 4)
    : allProducts.filter((p) => p.is_combo === 1).slice(0, 4);

  const siteUrl = getSiteUrl();

  return (
    <StoreShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: settings.site_name,
          url: siteUrl,
          logo: `${siteUrl}/images/kusthi-logo.png`,
          contactPoint: {
            "@type": "ContactPoint",
            email: settings.contact_email,
            telephone: settings.contact_phone,
            contactType: "customer service",
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: settings.site_name,
          url: siteUrl,
          potentialAction: {
            "@type": "SearchAction",
            target: `${siteUrl}/shop?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <div className="bg-white text-[#111111]">
        {/* Hero Banner */}
        <HeroCarousel banners={fallbackBanners} />

        {/* Section 1: Category Tabbed Discovery Shelf (Dynamic from Admin Settings & Catalog) */}
        {settings.home_discover_enabled !== "false" && (
          <HomeCatalogTabs
            categories={categories}
            products={allProducts}
            title={settings.home_discover_title || "Discover Your Next Favourite"}
            defaultTabLabel={settings.home_discover_default_tab_label || "Bestsellers"}
            defaultFilter={settings.home_discover_default_filter || "bestseller"}
            limit={Number(settings.home_discover_limit || 8)}
            ctaLabel={settings.home_discover_cta_label || "View All"}
          />
        )}

        {/* Section 2: Pure Ground Spices */}
        {pureGroundProducts.length > 0 && (
          <section className="py-10 sm:py-14 border-t border-[#F2F2F2]">
            <div className={container}>
              <h2 className="text-center font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mb-8">
                {pureGroundCat?.name || "Pure Ground Spices"}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
                {pureGroundProducts.map((p) => (
                  <ProductCard key={p.id} product={p} variant="minimal" />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href={
                    pureGroundCat
                      ? `/collections/${pureGroundCat.slug}`
                      : "/collections/products"
                  }
                  className="inline-flex items-center justify-center rounded-full bg-[#111111] hover:bg-black px-8 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  View All
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Section 3: Traditional Indian Spice Blends */}
        {blendProducts.length > 0 && (
          <section className="py-10 sm:py-14 border-t border-[#F2F2F2]">
            <div className={container}>
              <h2 className="text-center font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mb-8">
                {blendsCat?.name || "Traditional Indian Spice Blends"}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
                {blendProducts.map((p) => (
                  <ProductCard key={p.id} product={p} variant="minimal" />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href={
                    blendsCat
                      ? `/collections/${blendsCat.slug}`
                      : "/collections/products"
                  }
                  className="inline-flex items-center justify-center rounded-full bg-[#111111] hover:bg-black px-8 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  View All
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Section 4: Dynamic Mid-Page Discount & Promo Banner Showcase */}
        {settings.home_promo_enabled !== "false" && (
          <MidPromoBanner
            banners={promoBanners}
            layout={settings.home_promo_layout || "slider"}
            showcaseHeading={settings.home_showcase_heading || "Grind, Roast, Savour"}
          />
        )}

        {/* Section 5: Crushed & Coarse Ground Spices */}
        {crushedProducts.length > 0 && (
          <section className="py-10 sm:py-14 border-t border-[#F2F2F2]">
            <div className={container}>
              <h2 className="text-center font-serif-display text-2xl sm:text-3xl font-bold text-[#111111] mb-8">
                {crushedCat?.name || "Crushed & Coarse Ground Spices"}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6">
                {crushedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} variant="minimal" />
                ))}
              </div>
              <div className="mt-10 text-center">
                <Link
                  href={
                    crushedCat
                      ? `/collections/${crushedCat.slug}`
                      : "/collections/products"
                  }
                  className="inline-flex items-center justify-center rounded-full bg-[#111111] hover:bg-black px-8 py-2.5 text-xs font-bold text-white transition-colors"
                >
                  View All
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Section 6: Cook with Kusthi (Recipes & Spice Lore) */}
        {blogs.length > 0 && (
          <section className="py-12 sm:py-16 border-t border-[#F2F2F2]">
            <div className={container}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111]">
                  {settings.home_recipes_heading || "Cook with Kusthi"}
                </h2>
                <Link
                  href="/blog"
                  className="text-xs font-bold text-[#111111] hover:underline"
                >
                  View All
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {blogs.map((post) => (
                  <article key={post.id} className="group flex flex-col">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block aspect-[16/10] rounded-xl overflow-hidden bg-[#FAFAFA] border border-[#EAEAEA]"
                    >
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <h3 className="mt-4 font-serif-display text-xl font-bold text-[#111111] group-hover:text-[#8A5C2E] transition-colors">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#666666] leading-relaxed line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="mt-3">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center rounded bg-[#8B1E1E] hover:bg-[#6E1515] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white transition-colors"
                      >
                        Read More
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section 7: 3-Generation Heritage & Purity Promise Showcase */}
        <section className="py-12 sm:py-16 bg-white border-t border-[#F0F0F0]">
          <div className={container}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A5C2E]">
                  Our Heritage · Since the 1930s
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#111111] leading-tight">
                  Three Generations of Spice Expertise. Zero Fillers. Pure Integrity.
                </h2>
                <p className="text-sm text-[#555555] leading-relaxed">
                  Beginning with grandfather <strong>Krishnaswamy Subramaniam (K.S. Maniam)</strong>—owner of Singapore&apos;s iconic <strong>Indian Coffee House (Market Street, 1970s)</strong> and <strong>K.S. Maniam Brothers Spice Factory</strong>—our family spent 80–90 years perfecting masala blends across father <strong>Shri K.S. Elangovan&apos;s Durga Restaurant (Cecil/Market St CBD)</strong> and our 1985 Defu Lane mill.
                </p>
                <p className="text-sm text-[#555555] leading-relaxed">
                  Built on faith and an unbreakable vow against food fraud and starch bulking, our name <strong className="text-[#111111]">Kusthi</strong> honours India&apos;s Pehlwan wrestling &amp; <strong className="text-[#111111]">Karalakattai</strong> discipline—zero artificial colours, zero fillers, and pure nutrition worthy of our own children.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <Link
                    href="/about"
                    className="inline-flex items-center justify-center rounded-full bg-[#111111] hover:bg-black px-7 py-2.5 text-xs font-bold text-white transition-colors"
                  >
                    Explore Our Heritage &amp; Purity Promise →
                  </Link>
                  <Link
                    href="/about#why-kusthi"
                    className="inline-flex items-center justify-center rounded-full border border-[#CCCCCC] hover:border-[#111111] px-5 py-2.5 text-xs font-semibold text-[#111111] transition-colors"
                  >
                    Why KUSTHI &amp; Karalakattai
                  </Link>
                  <Link
                    href="/about#heritage-archive"
                    className="inline-flex items-center justify-center rounded-full border border-[#CCCCCC] hover:border-[#111111] px-5 py-2.5 text-xs font-semibold text-[#111111] transition-colors"
                  >
                    1985 Singapore Mill Photos
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                <Link
                  href="/about#heritage-archive"
                  className="group rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAFAFA]">
                    <img
                      src="/images/heritage/ks-maniam-bros-23-defu-lane-1985.jpg"
                      alt="K. S. Maniam Brothers Spice Mill Singapore 1985"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      1985 · 23 Defu Lane, Tampines
                    </div>
                    <div className="text-xs font-bold text-[#111111] mt-0.5">
                      Opening Ceremony (from Nelson Rd)
                    </div>
                  </div>
                </Link>

                <Link
                  href="/about#heritage-archive"
                  className="group rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAFAFA]">
                    <img
                      src="/images/heritage/father-krish-ks-maniam-portrait-1994.jpg"
                      alt="Krish with father Shri K.S. Elangovan beneath founder K.S. Maniam portrait"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      Three Generations
                    </div>
                    <div className="text-xs font-bold text-[#111111] mt-0.5">
                      Father, Son &amp; Founder Portrait
                    </div>
                  </div>
                </Link>

                <Link
                  href="/about#why-kusthi"
                  className="group rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAFAFA]">
                    <img
                      src="/images/heritage/traditional-pehlwan-kusthi-heritage.jpg"
                      alt="Traditional Indian Kusthi Pehlwan wrestler holding carved gada"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      Why the Name KUSTHI
                    </div>
                    <div className="text-xs font-bold text-[#111111] mt-0.5">
                      Pehlwani Purity &amp; Strength
                    </div>
                  </div>
                </Link>

                <Link
                  href="/about#why-kusthi"
                  className="group rounded-2xl border border-[#E5E5E5] bg-white overflow-hidden"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#FAFAFA]">
                    <img
                      src="/images/heritage/karalakattai-indian-clubs-training.jpg"
                      alt="Hand-turned wooden Karalakattai Indian clubs with turmeric and black pepper"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#8A5C2E]">
                      Karalakattai Discipline
                    </div>
                    <div className="text-xs font-bold text-[#111111] mt-0.5">
                      Pure Food &amp; Active Living
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section 8: Customer Reviews Strip */}
        {testimonials.length > 0 && (
          <section className="py-12 sm:py-16 bg-[#FAFAFA] border-t border-[#F0F0F0]">
            <div className={container}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {testimonials.slice(0, 4).map((t) => (
                  <figure
                    key={t.id}
                    className="bg-white rounded-xl border border-[#EAEAEA] p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${t.rating} out of 5 stars`}
                        role="img"
                      >
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                          />
                        ))}
                      </div>
                      <blockquote className="text-xs sm:text-sm text-[#333333] leading-relaxed">
                        “{t.quote}”
                      </blockquote>
                    </div>
                    <figcaption className="pt-2 border-t border-[#F2F2F2] text-xs">
                      <div className="font-bold text-[#111111]">{t.customer_name}</div>
                      <div className="text-[11px] text-[#777777]">
                        {t.customer_role}
                        {t.product_name ? ` · ${t.product_name}` : ""}
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Section 8: Purity & Quality Credentials Strip */}
        <section className="py-12 sm:py-14 bg-white border-t border-[#EEEEEE]">
          <div className={container}>
            <h2 className="text-center font-serif-display text-xl sm:text-2xl font-bold text-[#111111] mb-8">
              Purity Standard Behind Every Kitchen
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
              {TRUST_BADGES.map((b) => (
                <div
                  key={b.title}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-dashed border-[#D8D8D8] bg-[#FCFCFC] flex flex-col items-center justify-center text-center p-2"
                >
                  <b.icon className="w-5 h-5 text-[#111111] mb-1" />
                  <div className="text-xs font-bold text-[#111111] leading-tight">
                    {b.title}
                  </div>
                  <div className="text-[10px] text-[#777777]">{b.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
