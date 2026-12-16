import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { withTransaction } from "@/lib/db";
import { getProducts } from "@/lib/queries";

const variantSchema = z.object({
  id: z.number().int().positive().optional(),
  label: z.string().min(1),
  sku: z.string().min(2),
  price_inr: z.number().positive(),
  mrp_inr: z.number().positive(),
  stock: z.number().int().min(0),
  is_default: z.boolean().optional(),
});

const productSchema = z.object({
  category_id: z.number().int().positive(),
  name: z.string().min(2).max(180),
  slug: z.string().min(2).max(200),
  subtitle: z.string().max(255).optional().nullable(),
  short_description: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  origin: z.string().max(140).optional().nullable(),
  heat_level: z.enum(["none", "mild", "medium", "hot", "extra_hot"]).default("mild"),
  ingredients: z.string().optional().nullable(),
  culinary_uses: z.string().optional().nullable(),
  storage_info: z.string().max(300).optional().nullable(),
  badge: z.string().max(60).optional().nullable(),
  image_url: z.string().min(1),
  gallery_json: z.array(z.string()).optional(),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_combo: z.boolean().default(false),
  is_active: z.boolean().default(true),
  meta_title: z.string().max(180).optional().nullable(),
  meta_description: z.string().max(320).optional().nullable(),
  meta_keywords: z.string().max(300).optional().nullable(),
  variants: z.array(variantSchema).min(1),
});

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const products = await getProducts({ includeInactive: true });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const p = parsed.data;

    const productId = await withTransaction(async (conn) => {
      const [res] = await conn.execute(
        `INSERT INTO products (
          category_id, name, slug, subtitle, short_description, description, origin, heat_level,
          ingredients, culinary_uses, storage_info, badge, image_url, gallery_json,
          is_featured, is_bestseller, is_combo, is_active, meta_title, meta_description, meta_keywords
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.category_id,
          p.name.trim(),
          p.slug.trim().toLowerCase(),
          p.subtitle || null,
          p.short_description || null,
          p.description || null,
          p.origin || null,
          p.heat_level,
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
          p.meta_title || `${p.name} | Kusthi Spice`,
          p.meta_description || p.short_description || null,
          p.meta_keywords || null,
        ]
      );
      const id = (res as { insertId: number }).insertId;

      for (let i = 0; i < p.variants.length; i++) {
        const v = p.variants[i];
        await conn.execute(
          `INSERT INTO product_variants (product_id, label, sku, price_inr, mrp_inr, stock, is_default, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, v.label, v.sku, v.price_inr, v.mrp_inr, v.stock, v.is_default || i === 0 ? 1 : 0, i]
        );
      }

      return id;
    });

    return NextResponse.json({ ok: true, id: productId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 500 }
    );
  }
}
