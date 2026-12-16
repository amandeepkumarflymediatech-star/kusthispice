import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query } from "@/lib/db";
import type { Category } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const categories = await query<Category>(
    `SELECT c.*, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.sort_order ASC, c.id ASC`
  );
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const c = await req.json();
    const res = await execute(
      `INSERT INTO categories (name, slug, description, image_url, sort_order, is_active, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        c.name,
        c.slug,
        c.description || null,
        c.image_url || "/images/spice-jar-studio.svg",
        Number(c.sort_order || 0),
        c.is_active === false ? 0 : 1,
        c.meta_title || null,
        c.meta_description || null,
      ]
    );
    return NextResponse.json({ ok: true, id: res.insertId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create category" },
      { status: 500 }
    );
  }
}
