import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, withTransaction } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const productId = Number(id);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  try {
    const p = await req.json();

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE products SET
          category_id = ?, name = ?, slug = ?, subtitle = ?, short_description = ?, description = ?,
          origin = ?, heat_level = ?, ingredients = ?, culinary_uses = ?, storage_info = ?,
          badge = ?, image_url = ?, gallery_json = ?,
          is_featured = ?, is_bestseller = ?, is_combo = ?, is_active = ?,
          meta_title = ?, meta_description = ?, meta_keywords = ?
         WHERE id = ?`,
        [
          p.category_id,
          p.name,
          p.slug,
          p.subtitle || null,
          p.short_description || null,
          p.description || null,
          p.origin || null,
          p.heat_level || "mild",
          p.ingredients || null,
          p.culinary_uses || null,
          p.storage_info || null,
          p.badge || null,
          p.image_url,
          JSON.stringify(p.gallery_json || [p.image_url]),
          p.is_featured ? 1 : 0,
          p.is_bestseller ? 1 : 0,
          p.is_combo ? 1 : 0,
          p.is_active ? 1 : 0,
          p.meta_title || null,
          p.meta_description || null,
          p.meta_keywords || null,
          productId,
        ]
      );

      if (Array.isArray(p.variants) && p.variants.length > 0) {
        await conn.execute("DELETE FROM product_variants WHERE product_id = ?", [productId]);
        for (let i = 0; i < p.variants.length; i++) {
          const v = p.variants[i];
          await conn.execute(
            `INSERT INTO product_variants (product_id, label, sku, price_inr, mrp_inr, stock, is_default, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              productId,
              v.label,
              v.sku,
              Number(v.price_inr),
              Number(v.mrp_inr),
              Number(v.stock),
              v.is_default || i === 0 ? 1 : 0,
              i,
            ]
          );
        }
      }
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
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
  const productId = Number(id);
  if (!productId) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  await execute("DELETE FROM products WHERE id = ?", [productId]);
  return NextResponse.json({ ok: true });
}
