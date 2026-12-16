import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { checkDbHealth, query, queryOne } from "@/lib/db";
import { isSmtpConfigured } from "@/lib/mailer";
import { isStripeConfigured } from "@/lib/stripe";
import type { OrderRecord } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [dbHealth, kpis, recentOrders] = await Promise.all([
    checkDbHealth(),
    queryOne<{
      total_revenue: number;
      total_orders: number;
      paid_orders: number;
      active_products: number;
      published_blogs: number;
      subscribers: number;
      unread_messages: number;
    }>(`
      SELECT
        COALESCE((SELECT SUM(total_inr) FROM orders WHERE payment_status = 'paid'), 0) AS total_revenue,
        (SELECT COUNT(*) FROM orders) AS total_orders,
        (SELECT COUNT(*) FROM orders WHERE payment_status = 'paid') AS paid_orders,
        (SELECT COUNT(*) FROM products WHERE is_active = 1) AS active_products,
        (SELECT COUNT(*) FROM blog_posts WHERE is_published = 1) AS published_blogs,
        (SELECT COUNT(*) FROM newsletter_subscribers WHERE is_active = 1) AS subscribers,
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') AS unread_messages
    `),
    query<OrderRecord>("SELECT * FROM orders ORDER BY created_at DESC LIMIT 50"),
  ]);

  return NextResponse.json({
    kpis,
    recentOrders,
    health: {
      db: dbHealth,
      stripeConfigured: isStripeConfigured(),
      smtpConfigured: isSmtpConfigured(),
    },
  });
}
