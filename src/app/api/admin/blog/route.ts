import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute } from "@/lib/db";
import { getPublishedBlogs } from "@/lib/queries";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const posts = await getPublishedBlogs({ includeDrafts: true });
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const b = await req.json();
    const res = await execute(
      `INSERT INTO blog_posts (
        title, slug, category, excerpt, content, cover_image, author_name,
        read_time_minutes, tags, featured_product_slugs, is_published, published_at,
        meta_title, meta_description, meta_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        b.title,
        b.slug,
        b.category || "Recipes",
        b.excerpt,
        b.content,
        b.cover_image || "/images/recipe-biryani.svg",
        b.author_name || "Kusthi Culinary Kitchen",
        Number(b.read_time_minutes || 4),
        b.tags || null,
        b.featured_product_slugs || null,
        b.is_published ? 1 : 0,
        b.published_at ? new Date(b.published_at) : b.is_published ? new Date() : null,
        b.meta_title || `${b.title} | Kusthi Spice Journal`,
        b.meta_description || b.excerpt,
        b.meta_keywords || b.tags || null,
      ]
    );
    return NextResponse.json({ ok: true, id: res.insertId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create post" },
      { status: 500 }
    );
  }
}
