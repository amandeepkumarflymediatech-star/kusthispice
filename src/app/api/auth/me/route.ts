import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  ensureCustomerTables,
  getCustomerSession,
  signCustomerToken,
} from "@/lib/customer-auth";
import { execute, query, queryOne } from "@/lib/db";
import type { OrderItemRecord, OrderRecord } from "@/lib/types";

interface ExtendedOrderItem extends OrderItemRecord {
  product_slug?: string | null;
  image_url?: string | null;
  mrp_inr?: number | null;
}

export async function GET() {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ customer: null, orders: [], inquiries: [] });
  }

  try {
    await ensureCustomerTables();
    const customer = await queryOne<{
      id: number;
      name: string | null;
      email: string;
      phone: string | null;
      password_hash: string | null;
      google_id: string | null;
      avatar_url: string | null;
      default_address: string | null;
      default_city: string | null;
      default_state: string | null;
      default_postal_code: string | null;
      created_at: string;
    }>(
      `SELECT id, name, email, phone, password_hash, google_id, avatar_url,
              default_address, default_city, default_state, default_postal_code, created_at
       FROM customers WHERE id = ? LIMIT 1`,
      [Number(session.sub)]
    );

    if (!customer) {
      return NextResponse.json({ customer: null, orders: [], inquiries: [] });
    }

    const [orders, inquiries] = await Promise.all([
      query<OrderRecord>(
        "SELECT * FROM orders WHERE LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC LIMIT 50",
        [customer.email]
      ),
      query<{
        id: number;
        subject: string;
        message: string;
        status: string;
        created_at: string;
      }>(
        "SELECT id, subject, message, status, created_at FROM contact_messages WHERE LOWER(email) = LOWER(?) ORDER BY created_at DESC LIMIT 20",
        [customer.email]
      ),
    ]);

    if (orders.length > 0) {
      const ids = orders.map((o) => o.id);
      const placeholders = ids.map(() => "?").join(",");
      const items = await query<ExtendedOrderItem>(
        `SELECT oi.*, p.slug AS product_slug, p.image_url, pv.mrp_inr
         FROM order_items oi
         LEFT JOIN products p ON p.id = oi.product_id
         LEFT JOIN product_variants pv ON pv.id = oi.variant_id
         WHERE oi.order_id IN (${placeholders})
         ORDER BY oi.id ASC`,
        ids
      );
      const map = new Map<number, ExtendedOrderItem[]>();
      for (const item of items) {
        const arr = map.get(item.order_id) || [];
        arr.push(item);
        map.set(item.order_id, arr);
      }
      for (const o of orders) {
        o.items = map.get(o.id) || [];
      }
    }

    return NextResponse.json({
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        googleConnected: Boolean(customer.google_id),
        hasPassword: Boolean(customer.password_hash),
        avatar_url: customer.avatar_url,
        default_address: customer.default_address,
        default_city: customer.default_city,
        default_state: customer.default_state,
        default_postal_code: customer.default_postal_code,
        created_at: customer.created_at,
      },
      orders,
      inquiries,
    });
  } catch {
    return NextResponse.json({ customer: null, orders: [], inquiries: [] });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const defaultAddress = String(body.default_address || "").trim();
    const defaultCity = String(body.default_city || "").trim();
    const defaultState = String(body.default_state || "").trim();
    const defaultPostalCode = String(body.default_postal_code || "").trim();

    await execute(
      `UPDATE customers
       SET name = ?, phone = ?, default_address = ?, default_city = ?, default_state = ?, default_postal_code = ?
       WHERE id = ?`,
      [
        name || session.name,
        phone || null,
        defaultAddress || null,
        defaultCity || null,
        defaultState || null,
        defaultPostalCode || null,
        Number(session.sub),
      ]
    );

    const token = await signCustomerToken({
      sub: session.sub,
      email: session.email,
      name: name || session.name,
      avatarUrl: session.avatarUrl,
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update profile" },
      { status: 500 }
    );
  }
}
