import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, User } from "lucide-react";
import { ContactFormClient } from "@/components/ContactFormClient";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/ProductCard";
import { StoreShell } from "@/components/StoreShell";
import { renderSimpleMarkdown } from "@/lib/markdown";
import { getBlogBySlug, getProductsBySlugs, getPublishedBlogs, getSiteSettings } from "@/lib/queries";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) return {};
  return buildPageMetadata({
    routePath: `/blog/${post.slug}`,
    title: post.meta_title || `${post.title} | Kusthi Spice Journal`,
    description: post.meta_description || post.excerpt,
    keywords: post.meta_keywords || post.tags,
    image: post.cover_image,
    type: "article",
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();

  const slugs = (post.featured_product_slugs || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const [featuredProducts, allBlogs, settings] = await Promise.all([
    getProductsBySlugs(slugs),
    getPublishedBlogs({ limit: 4 }),
    getSiteSettings(),
  ]);

  const relatedPosts = allBlogs.filter((b) => b.id !== post.id).slice(0, 2);
  const siteUrl = getSiteUrl();

  return (
    <StoreShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: `${siteUrl}${post.cover_image}`,
          author: { "@type": "Person", name: post.author_name },
          publisher: {
            "@type": "Organization",
            name: "Kusthi Spice",
            logo: { "@type": "ImageObject", url: `${siteUrl}/images/kusthi-logo.png` },
          },
          datePublished: post.published_at || post.created_at,
          mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
        }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#666666] hover:text-[#111111] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Spice Journal
        </Link>

        <div className="space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#F7F7F7] border border-[#E5E5E5] text-[#111111] text-xs font-semibold uppercase tracking-wider">
            {post.category}
          </span>
          <h1 className="font-serif-display text-3xl sm:text-5xl font-bold text-[#111111] leading-tight">
            {post.title}
          </h1>
          <p className="text-lg text-[#555555]">{post.excerpt}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#666666] pt-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111]">
              <User className="w-4 h-4 text-[#666666]" />
              {post.author_name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#666666]" />
              {post.read_time_minutes} min read
            </span>
          </div>
        </div>

        <div className="my-8 rounded-2xl overflow-hidden border border-[#E5E5E5] aspect-[16/9] bg-white p-4 sm:p-6">
          <img
            src={post.cover_image}
            alt={post.title}
            className="w-full h-full object-contain"
          />
        </div>

        <div
          className="blog-prose bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-10 text-base"
          dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(post.content) }}
        />

        <section className="mt-14 border-t border-[#E5E5E5] pt-10" aria-labelledby="article-contact-heading">
          <div className="mb-7 max-w-2xl">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#8A5C2E]">We’re here to help</p>
            <h2 id="article-contact-heading" className="font-serif-display text-3xl font-semibold text-[#111111] sm:text-4xl">
              Have a question about this recipe?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#666666]">
              Ask our spice care team about ingredients, substitutions, or cooking tips. We’ll get back to you by email.
            </p>
          </div>
          <ContactFormClient settings={settings} initialSubject={`Question about: ${post.title}`} heading="Ask us about this recipe" />
        </section>

        {featuredProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#E5E5E5]">
            <h2 className="font-serif-display text-3xl font-bold text-[#111111] mb-6">
              Spices Used in This Article
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#E5E5E5]">
            <h2 className="font-serif-display text-2xl font-bold text-[#111111] mb-5">
              More From the Journal
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/blog/${rp.slug}`}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-5 hover:border-[#111111] transition-colors"
                >
                  <div className="text-xs font-semibold uppercase text-[#666666]">
                    {rp.category}
                  </div>
                  <h3 className="font-serif-display text-xl font-bold text-[#111111] mt-1">
                    {rp.title}
                  </h3>
                  <p className="text-xs text-[#555555] mt-1 line-clamp-2">{rp.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </StoreShell>
  );
}
