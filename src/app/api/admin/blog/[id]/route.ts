import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  try {
    const b = await req.json();
    await execute(
      `UPDATE blog_posts SET
        title = ?, slug = ?, category = ?, excerpt = ?, content = ?, cover_image = ?,
        author_name = ?, read_time_minutes = ?, tags = ?, featured_product_slugs = ?,
        is_published = ?, published_at = COALESCE(?, published_at, ?),
        meta_title = ?, meta_description = ?, meta_keywords = ?
       WHERE id = ?`,
      [
        b.title,
        b.slug,
        b.category,
        b.excerpt,
        b.content,
        b.cover_image,
        b.author_name,
        Number(b.read_time_minutes || 4),
        b.tags || null,
        b.featured_product_slugs || null,
        b.is_published ? 1 : 0,
        b.published_at ? new Date(b.published_at) : null,
        b.is_published ? new Date() : null,
        b.meta_title || null,
        b.meta_description || null,
        b.meta_keywords || null,
        Number(id),
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { id } = await context.params;
  await execute("DELETE FROM blog_posts WHERE id = ?", [Number(id)]);
  return NextResponse.json({ ok: true });
}
