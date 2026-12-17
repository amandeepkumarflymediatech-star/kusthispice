import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  CUSTOMER_COOKIE_NAME,
  ensureCustomerTables,
  signCustomerToken,
} from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  mode: z.enum(["login", "register"]),
  name: z.string().max(140).optional(),
  email: z.string().email(),
  password: z.string().min(6).max(120),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`pwd:${ip}`, 15, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and try again." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Enter a valid email and password (min 6 characters)." },
        { status: 400 }
      );
    }

    await ensureCustomerTables();
    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;

    if (parsed.data.mode === "register") {
      const existing = await queryOne<{ id: number }>(
        "SELECT id FROM customers WHERE email = ? LIMIT 1",
        [email]
      );
      if (existing) {
        return NextResponse.json(
          {
            error:
              "An account with this email already exists. Please sign in with Email Code or Google, then set a password in Account Security.",
          },
          { status: 409 }
        );
      }

      const hash = await bcrypt.hash(password, 10);
      const displayName = parsed.data.name?.trim() || email.split("@")[0];
      const insertRes = await execute(
        "INSERT INTO customers (name, email, password_hash) VALUES (?, ?, ?)",
        [displayName, email, hash]
      );
      const customerId = insertRes.insertId;

      const token = await signCustomerToken({
        sub: String(customerId),
        email,
        name: displayName,
      });

      const res = NextResponse.json({
        ok: true,
        customer: { id: customerId, email, name: displayName },
      });
      res.cookies.set(CUSTOMER_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
      return res;
    }

    const user = await queryOne<{
      id: number;
      name: string | null;
      email: string;
      password_hash: string | null;
    }>("SELECT id, name, email, password_hash FROM customers WHERE email = ? LIMIT 1", [
      email,
    ]);

    if (!user || !user.password_hash) {
      return NextResponse.json(
        { error: "Invalid email or password (or use Email Code sign-in)." },
        { status: 401 }
      );
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const displayName = user.name || user.email.split("@")[0];
    const token = await signCustomerToken({
      sub: String(user.id),
      email: user.email,
      name: displayName,
    });

    const res = NextResponse.json({
      ok: true,
      customer: { id: user.id, email: user.email, name: displayName },
    });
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
      { error: err instanceof Error ? err.message : "Authentication failed" },
      { status: 500 }
    );
  }
}
