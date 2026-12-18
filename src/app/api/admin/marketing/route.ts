import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query } from "@/lib/db";
import {
  ensureBannerPlacementColumn,
  ensureTestimonialMediaColumns,
} from "@/lib/queries";
import type { Banner, Coupon, Testimonial } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  await Promise.all([
    ensureBannerPlacementColumn(),
    ensureTestimonialMediaColumns(),
  ]);

  const [banners, coupons, testimonials] = await Promise.all([
    query<Banner>("SELECT * FROM banners ORDER BY sort_order ASC, id ASC"),
    query<Coupon>("SELECT * FROM coupons ORDER BY id DESC"),
    query<Testimonial>("SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC"),
  ]);

  return NextResponse.json({ banners, coupons, testimonials });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    await Promise.all([
      ensureBannerPlacementColumn(),
      ensureTestimonialMediaColumns(),
    ]);
    const body = await req.json();
    if (body.kind === "banner") {
      const b = body.data;
      const placement = b.placement === "promo" ? "promo" : "hero";
      await execute(
        `INSERT INTO banners (title, subtitle, badge, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_url, placement, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          b.title || "",
          b.subtitle || null,
          b.badge || null,
          b.cta_label || "Shop Now",
          b.cta_href || "/collections/products",
          b.secondary_cta_label || null,
          b.secondary_cta_href || null,
          b.image_url || "/images/products/turmeric-powder.jpg",
          placement,
          Number(b.sort_order || 1),
          b.is_active === false ? 0 : 1,
        ]
      );
    } else if (body.kind === "banners_bulk" && Array.isArray(body.items)) {
      for (const b of body.items) {
        const placement = b.placement === "promo" ? "promo" : "hero";
        await execute(
          `INSERT INTO banners (title, subtitle, badge, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_url, placement, sort_order, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            b.title || "",
            b.subtitle || null,
            b.badge || "__IMAGE_ONLY__",
            b.cta_label || "Shop Now",
            b.cta_href || "/collections/products",
            null,
            null,
            b.image_url,
            placement,
            Number(b.sort_order || 1),
            b.is_active === false ? 0 : 1,
          ]
        );
      }
    } else if (body.kind === "coupon") {
      const c = body.data;
      await execute(
        `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active)
         VALUES (UPPER(?), ?, ?, ?, ?, ?, ?)`,
        [
          c.code,
          c.description || null,
          c.discount_type || "percent",
          Number(c.discount_value),
          Number(c.min_order_inr || 0),
          c.max_discount_inr ? Number(c.max_discount_inr) : null,
          c.is_active === false ? 0 : 1,
        ]
      );
    } else if (body.kind === "testimonial") {
      const t = body.data;
      await execute(
        `INSERT INTO testimonials (customer_name, customer_role, quote, rating, product_name, image_url, video_url, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          t.customer_name,
          t.customer_role || null,
          t.quote,
          Number(t.rating || 5),
          t.product_name || null,
          t.image_url?.trim() || null,
          t.video_url?.trim() || null,
          Number(t.sort_order || 1),
          t.is_active === false ? 0 : 1,
        ]
      );
    } else {
      return NextResponse.json({ error: "Unknown marketing item kind" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save item" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    await Promise.all([
      ensureBannerPlacementColumn(),
      ensureTestimonialMediaColumns(),
    ]);
    const body = await req.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    if (body.kind === "banner") {
      const b = body.data;
      const placement = b.placement === "promo" ? "promo" : "hero";
      await execute(
        `UPDATE banners SET
          title = ?, subtitle = ?, badge = ?, cta_label = ?, cta_href = ?,
          image_url = ?, placement = ?, sort_order = ?, is_active = ?
         WHERE id = ?`,
        [
          b.title || "",
          b.subtitle || null,
          b.badge || null,
          b.cta_label || "Shop Now",
          b.cta_href || "/collections/products",
          b.image_url || "/images/products/turmeric-powder.jpg",
          placement,
          Number(b.sort_order || 1),
          b.is_active ? 1 : 0,
          id,
        ]
      );
    } else if (body.kind === "coupon") {
      const c = body.data;
      await execute(
        `UPDATE coupons SET
          code = UPPER(?), description = ?, discount_type = ?, discount_value = ?,
          min_order_inr = ?, max_discount_inr = ?, is_active = ?
         WHERE id = ?`,
        [
          c.code,
          c.description || null,
          c.discount_type || "percent",
          Number(c.discount_value),
          Number(c.min_order_inr || 0),
          c.max_discount_inr ? Number(c.max_discount_inr) : null,
          c.is_active ? 1 : 0,
          id,
        ]
      );
    } else if (body.kind === "testimonial") {
      const t = body.data;
      await execute(
        `UPDATE testimonials SET
          customer_name = ?, customer_role = ?, quote = ?, rating = ?,
          product_name = ?, image_url = ?, video_url = ?, sort_order = ?, is_active = ?
         WHERE id = ?`,
        [
          t.customer_name,
          t.customer_role || null,
          t.quote,
          Number(t.rating || 5),
          t.product_name || null,
          t.image_url?.trim() || null,
          t.video_url?.trim() || null,
          Number(t.sort_order || 1),
          t.is_active ? 1 : 0,
          id,
        ]
      );
    } else {
      return NextResponse.json({ error: "Unknown marketing item kind" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update item" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const kind = req.nextUrl.searchParams.get("kind");
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

  if (kind === "banner") await execute("DELETE FROM banners WHERE id = ?", [id]);
  else if (kind === "coupon") await execute("DELETE FROM coupons WHERE id = ?", [id]);
  else if (kind === "testimonial") await execute("DELETE FROM testimonials WHERE id = ?", [id]);
  else return NextResponse.json({ error: "Invalid kind" }, { status: 400 });

  return NextResponse.json({ ok: true });
}
