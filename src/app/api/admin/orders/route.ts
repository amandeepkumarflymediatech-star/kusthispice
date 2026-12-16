import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query, queryOne } from "@/lib/db";
import { sendOrderStatusUpdateEmail } from "@/lib/mailer";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const orders = await query<OrderRecord>(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 100"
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

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { orderId, fulfillment_status, tracking_number, notifyCustomer } = await req.json();
    await execute(
      "UPDATE orders SET fulfillment_status = ?, tracking_number = ? WHERE id = ?",
      [fulfillment_status, tracking_number || null, Number(orderId)]
    );

    if (notifyCustomer) {
      const updated = await queryOne<OrderRecord>("SELECT * FROM orders WHERE id = ?", [
        Number(orderId),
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
