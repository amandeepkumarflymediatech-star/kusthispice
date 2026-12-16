import React from "react";
import Link from "next/link";
import { ArrowRight, Clock, User } from "lucide-react";
import { StoreShell } from "@/components/StoreShell";
import { getPublishedBlogs } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({ routePath: "/blog" });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const activeCat = sp.category || "All";
  const allPosts = await getPublishedBlogs();
  const categories = ["All", ...Array.from(new Set(allPosts.map((p) => p.category)))];
  const posts =
    activeCat === "All"
      ? allPosts
      : allPosts.filter((p) => p.category === activeCat);

  return (
    <StoreShell>
      <section className="bg-[#F7F7F7] text-[#111111] py-14 border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666666]">
            The Spice Journal
          </div>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold mt-1">
            Recipes, Spice Craft &amp; Everyday Cooking
          </h1>
          <p className="text-sm sm:text-base text-[#555555] mt-2 max-w-2xl">
            Step-by-step home recipes, single-origin harvest stories, and kitchen wisdom from our spice sommeliers.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={cat === "All" ? "/blog" : `/blog?category=${encodeURIComponent(cat)}`}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                activeCat === cat
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-xl border border-[#E5E5E5] overflow-hidden flex flex-col hover:shadow-lg transition-all"
            >
              <div className="aspect-[16/10] bg-white p-4 overflow-hidden border-b border-[#F0F0F0]">
                <img
                  src={post.cover_image}
                  alt={post.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                    {post.category}
                  </span>
                  <h2 className="font-serif-display text-2xl font-bold text-[#111111] mt-1.5 group-hover:underline">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#555555] mt-2 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-[#F0F0F0] flex items-center justify-between text-xs text-[#666666]">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {post.author_name}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                    <Clock className="w-3.5 h-3.5" />
                    {post.read_time_minutes} min
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StoreShell>
  );
}
