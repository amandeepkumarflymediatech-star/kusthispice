import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Flame, Leaf, ShieldCheck, Star } from "lucide-react";
import { HeroCarousel } from "@/components/HeroCarousel";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { StoreShell } from "@/components/StoreShell";
import { getActiveBanners, getActiveCategories, getActiveTestimonials, getProducts, getPublishedBlogs, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return buildPageMetadata({ routePath: "/" }); }

const wrap = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-10";
const rail = "grid grid-flow-col auto-cols-[78%] sm:auto-cols-[46%] md:auto-cols-[32%] gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [&>*]:snap-start lg:grid-flow-row lg:grid-cols-4 lg:auto-cols-auto lg:gap-6 lg:overflow-visible";
const pillars = [
  { icon: Leaf, title: "Single-origin farms", desc: "Harvested at the source" },
  { icon: Flame, title: "Slow roasted", desc: "Small batches, deep aroma" },
  { icon: ShieldCheck, title: "Nothing added", desc: "No fillers or synthetic dyes" },
  { icon: Award, title: "Purity assured", desc: "Every batch lab tested" },
];

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`mb-3 text-[10px] font-bold uppercase tracking-[.24em] ${light ? "text-[#E3B967]" : "text-[#8A5C2E]"}`}>{children}</p>;
}
function SectionHead({ eyebrow, title, href, link }: { eyebrow: string; title: string; href?: string; link?: string }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><Eyebrow>{eyebrow}</Eyebrow><h2 className="font-serif-display text-3xl font-semibold tracking-tight text-[#17382A] sm:text-4xl">{title}</h2></div>{href && <Link href={href} className="inline-flex min-h-11 items-center gap-2 border-b border-[#A77A3F] text-sm font-semibold text-[#17382A] transition-colors hover:text-[#A77A3F]">{link}<ArrowRight className="h-4 w-4"/></Link>}</div>;
}

export default async function HomePage() {
  const [settings, banners, categories, bestsellers, combos, blogs, testimonials] = await Promise.all([
    getSiteSettings(), getActiveBanners(), getActiveCategories(), getProducts({ bestseller: true, limit: 8 }), getProducts({ combo: true, limit: 4 }), getPublishedBlogs({ limit: 3 }), getActiveTestimonials(),
  ]);
  const fallbackBanners = banners.length ? banners : [{ id: 1, title: "Pure strength. Unfiltered spice.", subtitle: "Single-origin Indian harvests, slow roasted in small batches and cold-ground to keep every vivid note intact.", badge: "From the source, with care", cta_label: "Shop the collection", cta_href: "/shop", secondary_cta_label: "Our story", secondary_cta_href: "/about", image_url: "/images/hero-spices.svg", sort_order: 1, is_active: 1 }];
  const siteUrl = getSiteUrl();

  return <StoreShell>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: settings.site_name, url: siteUrl, logo: `${siteUrl}/images/kusthi-logo.png`, contactPoint: { "@type": "ContactPoint", email: settings.contact_email, telephone: settings.contact_phone, contactType: "customer service" } }} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: settings.site_name, url: siteUrl, potentialAction: { "@type": "SearchAction", target: `${siteUrl}/shop?q={search_term_string}`, "query-input": "required name=search_term_string" } }} />
    <HeroCarousel banners={fallbackBanners}/>

    <section className="bg-[#F5F0E5] py-12 sm:py-16">
      <div className={wrap}><SectionHead eyebrow="Explore the pantry" title="A good meal starts here" href="/shop" link="Shop all spices"/>
        <div className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory sm:gap-7">
          {categories.map((cat, i) => <Link key={cat.id} href={`/collections/${cat.slug}`} className="group min-w-[116px] snap-start text-center sm:min-w-[150px]">
            <div className="relative aspect-square overflow-hidden rounded-t-[48%] rounded-b-[42%] border border-[#D8C7A7] bg-white p-3 transition-transform duration-300 group-hover:-translate-y-1"><img src={cat.image_url || "/images/products/turmeric-powder.jpg"} alt="" className="h-full w-full object-contain"/><span className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-[#17382A] text-xs text-[#F4D99B]">0{i + 1}</span></div>
            <h3 className="mt-3 font-serif-display text-lg font-semibold text-[#17382A] sm:text-xl">{cat.name}</h3>
          </Link>)}
        </div>
      </div>
    </section>

    <section className={`${wrap} py-14 sm:py-20`}><SectionHead eyebrow="Loved for a reason" title="The everyday favourites" href="/shop" link="See everything"/>
      {bestsellers.length === 0 ? <p className="rounded-2xl bg-[#F5F0E5] p-10 text-center text-[#6F6556]">{process.env.NODE_ENV === "development" ? "No products yet. Start MySQL and run npm run db:setup." : "New products are on the way. Please check back soon."}</p> : <div className={rail}>{bestsellers.map(p => <ProductCard key={p.id} product={p}/>)}</div>}
    </section>

    {combos.length > 0 && <section className="overflow-hidden bg-[#17382A] py-14 text-[#FFF9EC] sm:py-20"><div className={wrap}><div className="mb-9 flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><Eyebrow light>Made to be shared</Eyebrow><h2 className="font-serif-display text-3xl font-semibold sm:text-4xl">The gift of good flavour</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#D5D9CA]">Thoughtful spice pairings for curious cooks, generous hosts, and every table in between.</p></div><Link href="/collections/traditional-indian-spice-blends" className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-[#E3B967] px-6 text-sm font-bold text-[#17382A] transition hover:bg-[#F0D18D]">Discover gift sets<ArrowRight className="h-4 w-4"/></Link></div><div className={rail}>{combos.map(p => <ProductCard key={p.id} product={p}/>)}</div></div></section>}

    <section className="border-y border-[#E5DCC9] bg-[#FCFAF5]"><div className={`${wrap} grid grid-cols-2 gap-x-5 gap-y-8 py-10 lg:grid-cols-4 lg:py-12`}>{pillars.map(item => <div key={item.title} className="flex items-start gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAE2D0] text-[#8A5C2E]"><item.icon className="h-5 w-5"/></span><div><h3 className="font-serif-display text-lg font-semibold text-[#17382A]">{item.title}</h3><p className="mt-0.5 text-xs text-[#766D5D]">{item.desc}</p></div></div>)}</div></section>

    {blogs.length > 0 && <section className={`${wrap} py-14 sm:py-20`}><SectionHead eyebrow="Notes from our kitchen" title="A little inspiration" href="/blog" link="Visit the journal"/><div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">{blogs.map((post, i) => <Link key={post.id} href={`/blog/${post.slug}`} className="group"><div className={`aspect-[4/3] overflow-hidden border border-[#E8E1D4] bg-white p-3 ${i === 1 ? "rounded-t-[42%]" : "rounded-2xl"}`}><img src={post.cover_image} alt="" className="h-full w-full object-contain transition duration-700 group-hover:scale-105"/></div><p className="mt-4 text-[10px] font-bold uppercase tracking-[.18em] text-[#8A5C2E]">{post.category} <span className="px-1">·</span> {post.read_time_minutes} min read</p><h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#17382A] group-hover:text-[#8A5C2E]">{post.title}</h3><p className="mt-2 text-sm leading-6 text-[#766D5D] line-clamp-2">{post.excerpt}</p></Link>)}</div></section>}

    <section className="relative overflow-hidden bg-[#E9DFC9] py-14 sm:py-20"><div className={`${wrap} grid items-center gap-10 md:grid-cols-[.85fr_1.15fr]`}><div className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-full border border-[#B99B6A] bg-[#17382A] p-9"><div className="absolute inset-3 rounded-full border border-[#D7B66F]/50"/><img src="/images/kusthi-logo.png" alt="Kusthi Spice crest" className="relative h-4/5 w-4/5 object-contain"/></div><div><Eyebrow>Rooted in tradition</Eyebrow><h2 className="font-serif-display text-4xl font-semibold leading-[1.05] text-[#17382A] sm:text-5xl">Food is fuel.<br/>Spice should be pure.</h2><p className="mt-5 max-w-xl text-base leading-7 text-[#5D594D]">In traditional Indian akhadas, strength began with what went into the kitchen. We honour that discipline by partnering with single-origin farms, roasting in small batches, and milling every spice with care.</p><Link href="/about" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#17382A] px-6 text-sm font-semibold text-[#FFF9EC] transition hover:bg-[#27513D]">Get to know us<ArrowRight className="h-4 w-4"/></Link></div></div></section>

    {testimonials.length > 0 && <section className="bg-[#FCFAF5] py-14 sm:py-20"><div className={wrap}><SectionHead eyebrow="Kind words, shared" title="From your kitchens"/><div className={rail}>{testimonials.map(t => <figure key={t.id} className="flex min-h-56 flex-col justify-between border-l-2 border-[#D3AF67] bg-white p-6 shadow-[0_8px_30px_rgba(38,45,30,.05)]"><div><div className="mb-4 flex gap-1" aria-label={`${t.rating} out of 5 stars`} role="img">{Array.from({length:t.rating}).map((_,i)=><Star key={i} className="h-4 w-4 fill-[#C99B49] text-[#C99B49]"/>)}</div><blockquote className="font-serif-display text-xl leading-7 text-[#294333]">“{t.quote}”</blockquote></div><figcaption className="mt-6 text-xs text-[#766D5D]"><span className="block text-sm font-bold text-[#17382A]">{t.customer_name}</span>{t.customer_role}{t.product_name ? ` · ${t.product_name}` : ""}</figcaption></figure>)}</div></div></section>}
  </StoreShell>;
}
