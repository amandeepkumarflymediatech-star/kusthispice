import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCouponByCode } from "@/lib/queries";

const schema = z.object({
  code: z.string().min(2),
  subtotal: z.number().nonnegative(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid coupon request" }, { status: 400 });
    }

    const coupon = await getCouponByCode(parsed.data.code);
    if (!coupon) {
      return NextResponse.json({ error: "Coupon code is invalid or expired" }, { status: 404 });
    }

    if (parsed.data.subtotal < Number(coupon.min_order_inr)) {
      return NextResponse.json(
        {
          error: `Minimum order of ₹${Number(coupon.min_order_inr).toFixed(0)} required for ${coupon.code}`,
        },
        { status: 400 }
      );
    }

    let discount =
      coupon.discount_type === "percent"
        ? (parsed.data.subtotal * Number(coupon.discount_value)) / 100
        : Number(coupon.discount_value);

    if (coupon.max_discount_inr !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_inr));
    }
    discount = Math.min(discount, parsed.data.subtotal);

    return NextResponse.json({
      code: coupon.code,
      description: coupon.description,
      discount: Number(discount.toFixed(2)),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to validate coupon" },
      { status: 500 }
    );
  }
}
