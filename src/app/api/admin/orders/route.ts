import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query, queryOne, withTransaction } from "@/lib/db";
import { sendOrderStatusUpdateEmail } from "@/lib/mailer";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const orders = await query<OrderRecord>(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 200"
  );
  if (orders.length === 0) return NextResponse.json({ orders: [] });

  const ids = orders.map((o) => o.id);
  const placeholders = ids.map(() => "?").join(",");
  const items = await query<OrderItemRecord>(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders})`,
    ids
  );
  const itemsMap = new Map<number, OrderItemRecord[]>();
  for (const item of items) {
    const arr = itemsMap.get(item.order_id) || [];
    arr.push(item);
    itemsMap.set(item.order_id, arr);
  }

  return NextResponse.json({
    orders: orders.map((o) => ({ ...o, items: itemsMap.get(o.id) || [] })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const orderNumber =
      String(body.order_number || "").trim() ||
      `KST-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
    const subtotal = Number(body.subtotal_inr ?? body.total_inr ?? 0);
    const discount = Number(body.discount_inr || 0);
    const shipping = Number(body.shipping_inr || 0);
    const total = Number(body.total_inr ?? Math.max(0, subtotal - discount + shipping));

    const orderId = await withTransaction(async (conn) => {
      const [res] = await conn.execute<import("mysql2").ResultSetHeader>(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, shipping_city, shipping_state, shipping_postal_code, shipping_country,
          subtotal_inr, discount_inr, shipping_inr, total_inr, coupon_code,
          payment_status, fulfillment_status, tracking_number, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderNumber,
          body.customer_name,
          body.customer_email,
          body.customer_phone || "",
          body.shipping_address || "",
          body.shipping_city || "",
          body.shipping_state || "",
          body.shipping_postal_code || "",
          body.shipping_country || "India",
          subtotal,
          discount,
          shipping,
          total,
          body.coupon_code || null,
          body.payment_status || "paid",
          body.fulfillment_status || "placed",
          body.tracking_number || null,
          body.notes || null,
        ]
      );

      if (body.item_name) {
        const qty = Math.max(1, Number(body.item_quantity || 1));
        const unit = Number(body.item_price_inr ?? total / qty);
        await conn.execute(
          `INSERT INTO order_items (
            order_id, product_id, variant_id, product_name, variant_label, sku,
            unit_price_inr, quantity, line_total_inr
          ) VALUES (?, NULL, NULL, ?, ?, ?, ?, ?, ?)`,
          [
            res.insertId,
            body.item_name,
            body.item_variant || "100g Jar",
            body.item_sku || "MANUAL",
            unit,
            qty,
            unit * qty,
          ]
        );
      }

      return res.insertId;
    });

    return NextResponse.json({ ok: true, id: orderId, order_number: orderNumber });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const orderId = Number(body.orderId);
    if (!orderId) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    await execute(
      `UPDATE orders SET
        fulfillment_status = COALESCE(?, fulfillment_status),
        payment_status = COALESCE(?, payment_status),
        tracking_number = ?,
        customer_name = COALESCE(?, customer_name),
        customer_email = COALESCE(?, customer_email),
        customer_phone = COALESCE(?, customer_phone),
        shipping_address = COALESCE(?, shipping_address),
        shipping_city = COALESCE(?, shipping_city),
        shipping_state = COALESCE(?, shipping_state),
        shipping_postal_code = COALESCE(?, shipping_postal_code),
        notes = ?
       WHERE id = ?`,
      [
        body.fulfillment_status ?? null,
        body.payment_status ?? null,
        body.tracking_number || null,
        body.customer_name ?? null,
        body.customer_email ?? null,
        body.customer_phone ?? null,
        body.shipping_address ?? null,
        body.shipping_city ?? null,
        body.shipping_state ?? null,
        body.shipping_postal_code ?? null,
        body.notes || null,
        orderId,
      ]
    );

    if (body.notifyCustomer) {
      const updated = await queryOne<OrderRecord>("SELECT * FROM orders WHERE id = ?", [
        orderId,
      ]);
      if (updated) {
        await sendOrderStatusUpdateEmail(updated);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  try {
    await withTransaction(async (conn) => {
      await conn.execute("DELETE FROM order_items WHERE order_id = ?", [id]);
      await conn.execute("DELETE FROM orders WHERE id = ?", [id]);
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete order" },
      { status: 500 }
    );
  }
}
