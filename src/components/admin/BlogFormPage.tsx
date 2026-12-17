"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Globe, Upload } from "lucide-react";
import { AdminFormHeader } from "./AdminFormHeader";
import { isHtmlContent, renderSimpleMarkdown } from "@/lib/markdown";
import { swalError, swalToast } from "@/lib/swal";
import type { BlogPost, Product } from "@/lib/types";

const BlogRichEditor = dynamic(
  () => import("./BlogRichEditor").then((m) => m.BlogRichEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[360px] rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] flex items-center justify-center text-xs text-[#666666]">
        Loading CKEditor rich text editor...
      </div>
    ),
  }
);

interface BlogFormState {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author_name: string;
  read_time_minutes: number;
  tags: string;
  featured_product_slugs: string;
  is_published: boolean;
  published_at: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
}

const emptyPost: BlogFormState = {
  id: 0,
  title: "",
  slug: "",
  category: "Recipes",
  excerpt: "",
  content: "",
  cover_image: "/images/recipe-biryani.svg",
  author_name: "Kusthi Culinary Kitchen",
  read_time_minutes: 4,
  tags: "",
  featured_product_slugs: "",
  is_published: true,
  published_at: "",
  meta_title: "",
  meta_description: "",
  meta_keywords: "",
};

const CATEGORY_PRESETS = ["Recipes", "Spice Lore", "Health & Wellness", "Kitchen Guides"];

function toDateTimeLocal(val?: string | null): string {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function BlogFormPage({ postId }: { postId?: number }) {
  const router = useRouter();
  const isNew = !postId;
  const [form, setForm] = useState<BlogFormState>(emptyPost);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoading(true);
      try {
        const [pRes, bRes] = await Promise.all([
          fetch("/api/admin/products"),
          isNew ? Promise.resolve(null) : fetch("/api/admin/blog"),
        ]);
        const pData = await pRes.json();
        if (cancelled) return;
        setProducts(pData.products || []);

        if (!isNew && bRes) {
          const bData = await bRes.json();
          const posts: BlogPost[] = bData.posts || [];
          const post = posts.find((p) => p.id === postId);
          if (!post) {
            setNotFound(true);
            return;
          }
          const initialHtml = isHtmlContent(post.content)
            ? post.content
            : renderSimpleMarkdown(post.content);

          setForm({
            id: post.id,
            title: post.title,
            slug: post.slug,
            category: post.category,
            excerpt: post.excerpt,
            content: initialHtml,
            cover_image: post.cover_image,
            author_name: post.author_name,
            read_time_minutes: post.read_time_minutes,
            tags: post.tags || "",
            featured_product_slugs: post.featured_product_slugs || "",
            is_published: Boolean(post.is_published),
            published_at: toDateTimeLocal(post.published_at || post.created_at),
            meta_title: post.meta_title || "",
            meta_description: post.meta_description || "",
            meta_keywords: post.meta_keywords || "",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [isNew, postId]);

  const selectedSlugs = useMemo(
    () =>
      form.featured_product_slugs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [form.featured_product_slugs]
  );

  function toggleProductSlug(slug: string) {
    const exists = selectedSlugs.includes(slug);
    const next = exists
      ? selectedSlugs.filter((s) => s !== slug)
      : [...selectedSlugs, slug];
    setForm({ ...form, featured_product_slugs: next.join(", ") });
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Upload failed", data.error || "Could not upload image.");
        return;
      }
      if (data.url) {
        setForm({ ...form, cover_image: data.url });
        await swalToast("Cover image uploaded");
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const plainText = form.content.replace(/<[^>]*>/g, "").trim();
    const hasImage = /<img\b/i.test(form.content);
    if (!plainText && !hasImage) {
      await swalError("Article content required", "Please write the article body before saving.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        published_at: form.published_at
          ? new Date(form.published_at).toISOString()
          : null,
      };
      const res = await fetch(isNew ? "/api/admin/blog" : `/api/admin/blog/${postId}`, {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Failed to save post", data.error || "Please check article fields.");
        return;
      }
      await swalToast(isNew ? "Article published" : "Article updated");
      router.push("/admin/blog");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/blog"
          backLabel="Back to Blog & Recipes"
          title={isNew ? "Create Blog Post / Recipe" : "Edit Article"}
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 text-sm text-[#666666]">
          Loading article...
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="space-y-6">
        <AdminFormHeader
          backHref="/admin/blog"
          backLabel="Back to Blog & Recipes"
          title="Article Not Found"
        />
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-8 space-y-4">
          <p className="text-sm text-[#666666]">Article #{postId} could not be found.</p>
          <Link
            href="/admin/blog"
            className="inline-flex px-5 py-2.5 rounded-full btn-primary text-xs font-bold"
          >
            Return to Blog &amp; Recipes
          </Link>
        </div>
      </div>
    );
  }

  const previewTitle = form.meta_title || `${form.title || "Untitled Recipe"} | Kusthi Spice Journal`;
  const previewDesc =
    form.meta_description ||
    form.excerpt ||
    "Explore authentic Indian spice recipes and culinary lore from Kusthi Spice.";

  return (
    <div className="space-y-6">
      <AdminFormHeader
        backHref="/admin/blog"
        backLabel="Back to Blog & Recipes"
        title={isNew ? "Create Blog Post / Recipe" : `Edit: ${form.title}`}
        subtitle="Configure article content, cover image, linked spices, publishing status, and full SEO metadata."
        rightSlot={
          !isNew && form.slug ? (
            <Link
              href={`/blog/${form.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#111111] text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live Article
            </Link>
          ) : undefined
        }
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Article Basics & Publishing */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                1. Article Details &amp; Publishing
              </h3>
              <p className="text-xs text-[#666666]">
                Title, URL slug, category, author attribution, and publication timing.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAFAFA] border border-[#E5E5E5] text-xs font-bold text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              {form.is_published ? "Published Live" : "Saved as Draft"}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Article Title *
              </label>
              <input
                required
                placeholder="e.g. Authentic Chettinad Pepper Chicken"
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm({
                    ...form,
                    title,
                    slug: isNew
                      ? title
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "")
                      : form.slug,
                  });
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                URL Slug * <span className="font-normal text-[#888888]">(/blog/{form.slug || "slug"})</span>
              </label>
              <input
                required
                placeholder="authentic-chettinad-pepper-chicken"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Category *
              </label>
              <input
                required
                placeholder="Recipes"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {CATEGORY_PRESETS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      form.category === cat
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#FAFAFA] text-[#666666] border-[#E5E5E5] hover:border-[#111111]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Author Name *
              </label>
              <input
                required
                placeholder="Kusthi Culinary Kitchen"
                value={form.author_name}
                onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Read Time (minutes) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.read_time_minutes}
                onChange={(e) =>
                  setForm({ ...form, read_time_minutes: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                Published Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={form.published_at}
                onChange={(e) => setForm({ ...form, published_at: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>
        </section>

        {/* Section 2: Cover Image & Excerpt */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3">
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              2. Cover Image &amp; Short Excerpt
            </h3>
            <p className="text-xs text-[#666666]">
              Upload a cover visual and write the summary shown on blog cards and social previews.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5]">
            <div className="sm:col-span-3">
              <div className="aspect-[16/10] rounded-lg bg-white border border-[#E5E5E5] overflow-hidden flex items-center justify-center">
                <img
                  src={form.cover_image || "/images/recipe-biryani.svg"}
                  alt="Cover preview"
                  className="w-full h-full object-contain p-1"
                />
              </div>
            </div>
            <div className="sm:col-span-9 space-y-2">
              <label className="block text-xs font-bold text-[#666666]">
                Cover Image URL *
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  required
                  placeholder="/uploads/recipe-cover.jpg"
                  value={form.cover_image}
                  onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-[#E5E5E5] bg-white text-sm"
                />
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#111111] bg-white text-xs font-bold text-[#111111] cursor-pointer hover:bg-[#111111] hover:text-white transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload Cover"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Article Excerpt / Summary *
            </label>
            <textarea
              required
              rows={2}
              placeholder="A concise 1–2 sentence hook summarizing the recipe or spice story..."
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </section>

        {/* Section 3: CKEditor Rich Content */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEEEEE] pb-3">
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                3. Full Article Body (CKEditor) *
              </h3>
              <p className="text-xs text-[#666666]">
                Format headings, bold/italic text, lists, blockquotes, tables, links, and inline recipe images.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-[#666666]">
              {form.content.replace(/<[^>]*>/g, "").trim().length} words/chars
            </span>
          </div>
          <BlogRichEditor
            value={form.content}
            onChange={(html) => setForm((prev) => ({ ...prev, content: html }))}
          />
        </section>

        {/* Section 4: Linked Spices & Tags */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3">
            <h3 className="font-serif-display text-lg font-bold text-[#111111]">
              4. Featured Spices &amp; Tags
            </h3>
            <p className="text-xs text-[#666666]">
              Link Kusthi Spice products used in this recipe so readers can shop directly from the article.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#666666]">
              Linked Product Slugs (comma-separated)
            </label>
            <input
              placeholder="turmeric-powder, black-pepper-powder, chettinad-curry-powder"
              value={form.featured_product_slugs}
              onChange={(e) =>
                setForm({ ...form, featured_product_slugs: e.target.value })
              }
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
            {products.length > 0 && (
              <div className="pt-1">
                <div className="text-[11px] font-semibold text-[#666666] mb-1.5">
                  Click spices to toggle link:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {products.map((p) => {
                    const active = selectedSlugs.includes(p.slug);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProductSlug(p.slug)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          active
                            ? "bg-[#111111] text-white border-[#111111]"
                            : "bg-[#FAFAFA] text-[#555555] border-[#E5E5E5] hover:border-[#111111]"
                        }`}
                      >
                        {active && <Check className="w-3 h-3 text-[#E3B967]" />}
                        {p.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#666666] mb-1">
              Tags (comma-separated)
            </label>
            <input
              placeholder="biryani, south indian, turmeric, immunity, slow cooking"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>
        </section>

        {/* Section 5: Search Engine Optimization (SEO) */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EEEEEE] pb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#8A5C2E]" />
            <div>
              <h3 className="font-serif-display text-lg font-bold text-[#111111]">
                5. SEO &amp; Search Snippet Metadata
              </h3>
              <p className="text-xs text-[#666666]">
                Optimize how this article appears on Google search and social shares.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
                <label>SEO Meta Title</label>
                <span className="font-normal text-[#888888]">
                  {(form.meta_title || "").length}/60 recommended
                </span>
              </div>
              <input
                placeholder="Defaults to Article Title | Kusthi Spice Journal"
                value={form.meta_title}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#666666] mb-1">
                SEO Meta Keywords
              </label>
              <input
                placeholder="Defaults to Tags if left blank"
                value={form.meta_keywords}
                onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#666666] mb-1">
              <label>SEO Meta Description</label>
              <span className="font-normal text-[#888888]">
                {(form.meta_description || "").length}/160 recommended
              </span>
            </div>
            <textarea
              rows={2}
              placeholder="Defaults to Article Excerpt if left blank"
              value={form.meta_description}
              onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-[#E5E5E5] text-sm"
            />
          </div>

          <div className="rounded-xl border border-[#EEEEEE] bg-[#FAFAFA] p-4 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
              Google Search Snippet Preview
            </div>
            <div className="text-sm font-semibold text-[#1A0DAB] line-clamp-1">
              {previewTitle}
            </div>
            <div className="text-xs text-[#006621]">
              kusthispice.com/blog/{form.slug || "article-slug"}
            </div>
            <div className="text-xs text-[#545454] line-clamp-2">{previewDesc}</div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full btn-primary text-sm font-bold disabled:opacity-60"
          >
            {saving ? "Saving..." : isNew ? "Publish Article" : "Save Article Changes"}
          </button>
          <Link
            href="/admin/blog"
            className="px-5 py-2.5 rounded-full border border-[#E5E5E5] text-xs font-bold text-[#666666] hover:text-[#111111]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
