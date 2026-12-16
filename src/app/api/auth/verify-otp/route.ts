import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  CUSTOMER_COOKIE_NAME,
  ensureCustomerTables,
  signCustomerToken,
} from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
  code: z.string().min(4).max(12),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter your email and 6-digit code." }, { status: 400 });
    }

    await ensureCustomerTables();

    const email = parsed.data.email.trim().toLowerCase();
    const code = parsed.data.code.trim();

    const otpRow = await queryOne<{ id: number }>(
      `SELECT id FROM customer_otps
       WHERE email = ? AND code = ? AND used = 0 AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [email, code]
    );

    if (!otpRow) {
      return NextResponse.json(
        { error: "Invalid or expired verification code." },
        { status: 401 }
      );
    }

    await execute("UPDATE customer_otps SET used = 1 WHERE id = ?", [otpRow.id]);

    let customer = await queryOne<{ id: number; name: string | null; email: string }>(
      "SELECT id, name, email FROM customers WHERE email = ? LIMIT 1",
      [email]
    );

    if (!customer) {
      const defaultName = email.split("@")[0];
      const res = await execute("INSERT INTO customers (name, email) VALUES (?, ?)", [
        defaultName,
        email,
      ]);
      customer = { id: res.insertId, name: defaultName, email };
    }

    const token = await signCustomerToken({
      sub: String(customer.id),
      email: customer.email,
      name: customer.name || customer.email.split("@")[0],
    });

    const response = NextResponse.json({
      ok: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name || customer.email.split("@")[0],
      },
    });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
