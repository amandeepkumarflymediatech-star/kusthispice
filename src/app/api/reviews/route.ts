import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCustomerSession } from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const reviewSchema = z.object({
  productId: z.number().int().positive(),
  reviewerName: z.string().min(2).max(100),
  reviewerCity: z.string().max(80).optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(140).optional(),
  comment: z.string().min(8).max(1500),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`review:${ip}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill in your name, rating, and a brief review." },
        { status: 400 }
      );
    }

    const { productId, reviewerName, reviewerCity, rating, title, comment } = parsed.data;
    const customer = await getCustomerSession();
    const isVerifiedBuyer = customer ? 1 : 0;

    await execute(
      `INSERT INTO product_reviews (product_id, reviewer_name, reviewer_city, rating, title, comment, is_verified, is_approved)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        productId,
        reviewerName.trim(),
        reviewerCity?.trim() || null,
        rating,
        title?.trim() || null,
        comment.trim(),
        isVerifiedBuyer,
      ]
    );

    const stats = await queryOne<{ avg_rating: number; cnt: number }>(
      "SELECT AVG(rating) AS avg_rating, COUNT(*) AS cnt FROM product_reviews WHERE product_id = ? AND is_approved = 1",
      [productId]
    );

    if (stats) {
      await execute("UPDATE products SET rating_avg = ?, review_count = ? WHERE id = ?", [
        Number(stats.avg_rating || 5).toFixed(2),
        stats.cnt,
        productId,
      ]);
    }

    return NextResponse.json({ ok: true, message: "Thank you for reviewing this spice!" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to submit review" },
      { status: 500 }
    );
  }
}
