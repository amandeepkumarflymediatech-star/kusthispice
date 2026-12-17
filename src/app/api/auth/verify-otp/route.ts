import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  CUSTOMER_COOKIE_NAME,
  ensureCustomerTables,
  signCustomerToken,
} from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  code: z.string().min(4).max(12),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`otp-verify:${ip}`, 15, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please request a new code later." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter your email and 6-digit code." },
        { status: 400 }
      );
    }

    await ensureCustomerTables();

    const email = parsed.data.email.trim().toLowerCase();
    const code = parsed.data.code.trim();

    const activeOtp = await queryOne<{ id: number; code: string; attempts: number }>(
      `SELECT id, code, attempts FROM customer_otps
       WHERE email = ? AND used = 0 AND expires_at > NOW()
       ORDER BY id DESC LIMIT 1`,
      [email]
    );

    if (!activeOtp || activeOtp.attempts >= 5) {
      if (activeOtp && activeOtp.attempts >= 5) {
        await execute("UPDATE customer_otps SET used = 1 WHERE id = ?", [activeOtp.id]);
      }
      return NextResponse.json(
        { error: "Invalid or expired verification code." },
        { status: 401 }
      );
    }

    if (activeOtp.code !== code) {
      const nextAttempts = activeOtp.attempts + 1;
      await execute(
        "UPDATE customer_otps SET attempts = ?, used = IF(? >= 5, 1, 0) WHERE id = ?",
        [nextAttempts, nextAttempts, activeOtp.id]
      );
      return NextResponse.json(
        { error: "Invalid or expired verification code." },
        { status: 401 }
      );
    }

    await execute("UPDATE customer_otps SET used = 1 WHERE id = ?", [activeOtp.id]);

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
