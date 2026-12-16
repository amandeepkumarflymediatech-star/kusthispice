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
    const c = await req.json();
    await execute(
      `UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, sort_order = ?, is_active = ?, meta_title = ?, meta_description = ? WHERE id = ?`,
      [
        c.name,
        c.slug,
        c.description || null,
        c.image_url || null,
        Number(c.sort_order || 0),
        c.is_active ? 1 : 0,
        c.meta_title || null,
        c.meta_description || null,
        Number(id),
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update category" },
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
  try {
    await execute("DELETE FROM categories WHERE id = ?", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cannot delete category in use" },
      { status: 400 }
    );
  }
}
