import { query, queryOne, withTransaction } from "./db";
import { sendOrderConfirmationEmail } from "./mailer";
import type { OrderItemRecord, OrderRecord } from "./types";

export async function finalizePaidOrder(
  stripeSessionId: string,
  paymentIntentId?: string | null
): Promise<OrderRecord | null> {
  let orderToEmail: { order: OrderRecord; items: OrderItemRecord[] } | null = null;

  const updatedOrder = await withTransaction(async (conn) => {
    const [rows] = await conn.query(
      "SELECT * FROM orders WHERE stripe_session_id = ? LIMIT 1 FOR UPDATE",
      [stripeSessionId]
    );
    const order = (rows as OrderRecord[])[0];
    if (!order) return null;

    const [itemRows] = await conn.query(
      "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
      [order.id]
    );
    const items = itemRows as OrderItemRecord[];

    if (order.payment_status !== "paid") {
      await conn.execute(
        `UPDATE orders
         SET payment_status = 'paid',
             stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id)
         WHERE id = ?`,
        [paymentIntentId || null, order.id]
      );

      for (const item of items) {
        if (item.variant_id) {
          await conn.execute(
            "UPDATE product_variants SET stock = GREATEST(0, stock - ?) WHERE id = ?",
            [item.quantity, item.variant_id]
          );
        }
      }
      order.payment_status = "paid";
    }

    if (!order.confirmation_email_sent) {
      await conn.execute(
        "UPDATE orders SET confirmation_email_sent = 1 WHERE id = ?",
        [order.id]
      );
      orderToEmail = { order: { ...order, payment_status: "paid" }, items };
    }

    return { ...order, items };
  });

  if (orderToEmail) {
    const payload = orderToEmail as { order: OrderRecord; items: OrderItemRecord[] };
    await sendOrderConfirmationEmail(payload.order, payload.items);
  }

  return updatedOrder;
}

export async function getOrderDetailsBySessionId(
  stripeSessionId: string
): Promise<OrderRecord | null> {
  const order = await queryOne<OrderRecord>(
    "SELECT * FROM orders WHERE stripe_session_id = ? LIMIT 1",
    [stripeSessionId]
  );
  if (!order) return null;
  const items = await query<OrderItemRecord>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
    [order.id]
  );
  return { ...order, items };
}
