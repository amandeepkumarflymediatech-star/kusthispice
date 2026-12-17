import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { execute, query, queryOne, withTransaction } from "@/lib/db";
import { sendOrderConfirmationEmail } from "@/lib/mailer";
import { getCouponByCode, getSiteSettings } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

const checkoutSchema = z.object({
  customerName: z.string().min(2).max(140),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(7).max(40),
  shippingAddress: z.string().min(5).max(300),
  shippingCity: z.string().min(2).max(100),
  shippingState: z.string().min(2).max(100),
  shippingPostalCode: z.string().min(4).max(30),
  shippingCountry: z.string().min(2).max(80).default("India"),
  couponCode: z.string().max(40).optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
  paymentMethod: z.enum(["stripe", "cod"]).default("stripe"),
  items: z
    .array(
      z.object({
        variantId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all shipping fields and cart items." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.paymentMethod === "stripe" && !isStripeConfigured()) {
      return NextResponse.json(
        {
          error:
            "Stripe is not configured yet. Add STRIPE_SECRET_KEY in .env or select Cash on Delivery (COD).",
        },
        { status: 503 }
      );
    }

    const variantIds = data.items.map((i) => i.variantId);
    const placeholders = variantIds.map(() => "?").join(",");

    const variantRows = await query<{
      variant_id: number;
      product_id: number;
      product_name: string;
      variant_label: string;
      sku: string;
      price_inr: number;
      stock: number;
      image_url: string;
    }>(
      `SELECT pv.id AS variant_id, p.id AS product_id, p.name AS product_name,
              pv.label AS variant_label, pv.sku, pv.price_inr, pv.stock, p.image_url
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       WHERE pv.id IN (${placeholders}) AND p.is_active = 1`,
      variantIds
    );

    const variantMap = new Map(variantRows.map((v) => [v.variant_id, v]));
    let subtotal = 0;
    const verifiedItems: Array<{
      productId: number;
      variantId: number;
      productName: string;
      variantLabel: string;
      sku: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
      imageUrl: string;
    }> = [];

    for (const reqItem of data.items) {
      const dbVariant = variantMap.get(reqItem.variantId);
      if (!dbVariant) {
        return NextResponse.json(
          { error: "One or more items in your cart are no longer available." },
          { status: 400 }
        );
      }
      if (dbVariant.stock < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Only ${dbVariant.stock} units left for ${dbVariant.product_name} (${dbVariant.variant_label}).`,
          },
          { status: 400 }
        );
      }
      const unitPrice = Number(dbVariant.price_inr);
      const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
      subtotal += lineTotal;
      verifiedItems.push({
        productId: dbVariant.product_id,
        variantId: dbVariant.variant_id,
        productName: dbVariant.product_name,
        variantLabel: dbVariant.variant_label,
        sku: dbVariant.sku,
        unitPrice,
        quantity: reqItem.quantity,
        lineTotal,
        imageUrl: dbVariant.image_url,
      });
    }

    subtotal = Number(subtotal.toFixed(2));

    let discount = 0;
    let appliedCouponCode: string | null = null;
    if (data.couponCode && data.couponCode.trim()) {
      const coupon = await getCouponByCode(data.couponCode.trim());
      if (coupon && subtotal >= Number(coupon.min_order_inr)) {
        discount =
          coupon.discount_type === "percent"
            ? (subtotal * Number(coupon.discount_value)) / 100
            : Number(coupon.discount_value);
        if (coupon.max_discount_inr !== null) {
          discount = Math.min(discount, Number(coupon.max_discount_inr));
        }
        discount = Number(Math.min(discount, subtotal).toFixed(2));
        appliedCouponCode = coupon.code;
      }
    }

    const settings = await getSiteSettings();
    const freeThreshold = Number(settings.free_shipping_threshold || 499);
    const flatShipping = Number(settings.shipping_fee_inr || 49);
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shipping = discountedSubtotal >= freeThreshold ? 0 : flatShipping;
    const grandTotal = Number((discountedSubtotal + shipping).toFixed(2));

    const orderNumber = `KS-${Date.now().toString().slice(-6)}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const noteCombined =
      data.paymentMethod === "cod"
        ? `[Cash on Delivery] ${data.notes?.trim() || ""}`.trim()
        : data.notes?.trim() || null;

    const orderId = await withTransaction(async (conn) => {
      const [res] = await conn.execute(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, shipping_city, shipping_state, shipping_postal_code, shipping_country,
          subtotal_inr, discount_inr, shipping_inr, total_inr, coupon_code,
          payment_status, fulfillment_status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'placed', ?)`,
        [
          orderNumber,
          data.customerName.trim(),
          data.customerEmail.trim(),
          data.customerPhone.trim(),
          data.shippingAddress.trim(),
          data.shippingCity.trim(),
          data.shippingState.trim(),
          data.shippingPostalCode.trim(),
          data.shippingCountry.trim(),
          subtotal,
          discount,
          shipping,
          grandTotal,
          appliedCouponCode,
          noteCombined,
        ]
      );
      const insertedOrderId = (res as { insertId: number }).insertId;

      for (const item of verifiedItems) {
        await conn.execute(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, product_name, variant_label, sku,
            unit_price_inr, quantity, line_total_inr
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            insertedOrderId,
            item.productId,
            item.variantId,
            item.productName,
            item.variantLabel,
            item.sku,
            item.unitPrice,
            item.quantity,
            item.lineTotal,
          ]
        );

        if (data.paymentMethod === "cod") {
          await conn.execute(
            "UPDATE product_variants SET stock = GREATEST(0, stock - ?) WHERE id = ?",
            [item.quantity, item.variantId]
          );
        }
      }

      return insertedOrderId;
    });

    const siteUrl = getSiteUrl();

    if (data.paymentMethod === "cod") {
      const orderRow = await queryOne<OrderRecord>("SELECT * FROM orders WHERE id = ?", [
        orderId,
      ]);
      const itemRows = await query<OrderItemRecord>(
        "SELECT * FROM order_items WHERE order_id = ?",
        [orderId]
      );
      if (orderRow) {
        await sendOrderConfirmationEmail(orderRow, itemRows);
        await execute("UPDATE orders SET confirmation_email_sent = 1 WHERE id = ?", [
          orderId,
        ]);
      }

      return NextResponse.json({
        checkoutUrl: `${siteUrl}/checkout/success?orderNumber=${encodeURIComponent(
          orderNumber
        )}&email=${encodeURIComponent(data.customerEmail.trim())}`,
        orderNumber,
      });
    }

    const stripe = getStripe();

    const lineItems = verifiedItems.map((item) => ({
      price_data: {
        currency: "inr",
        product_data: {
          name: `${item.productName} (${item.variantLabel})`,
          metadata: { sku: item.sku },
        },
        unit_amount: Math.round(item.unitPrice * 100),
      },
      quantity: item.quantity,
    }));

    if (shipping > 0) {
      lineItems.push({
        price_data: {
          currency: "inr",
          product_data: {
            name: "Standard Pan-India Shipping",
            metadata: { sku: "SHIPPING" },
          },
          unit_amount: Math.round(shipping * 100),
        },
        quantity: 1,
      });
    }

    let stripeDiscounts: Array<{ coupon: string }> | undefined;
    if (discount > 0) {
      const stripeCoupon = await stripe.coupons.create({
        amount_off: Math.round(discount * 100),
        currency: "inr",
        duration: "once",
        name: appliedCouponCode || "Promo Discount",
      });
      stripeDiscounts = [{ coupon: stripeCoupon.id }];
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: data.customerEmail.trim(),
      line_items: lineItems,
      discounts: stripeDiscounts,
      metadata: {
        orderId: String(orderId),
        orderNumber,
      },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout?cancelled=1`,
    });

    await execute("UPDATE orders SET stripe_session_id = ? WHERE id = ?", [
      session.id,
      orderId,
    ]);

    return NextResponse.json({
      checkoutUrl: session.url,
      orderNumber,
    });
  } catch (err) {
    console.error("[Checkout error]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initialize checkout" },
      { status: 500 }
    );
  }
}
