import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureCustomerTables } from "@/lib/customer-auth";
import { execute } from "@/lib/db";
import { isSmtpConfigured, sendCustomerOtpEmail } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`otp-req-ip:${ip}`, 8, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many code requests. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const emailLimit = checkRateLimit(`otp-req-email:${email}`, 4, 10 * 60 * 1000);
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: "Code recently sent. Please check your inbox or wait a minute." },
        { status: 429, headers: { "Retry-After": String(emailLimit.retryAfterSec) } }
      );
    }

    await ensureCustomerTables();

    const code = String(crypto.randomInt(100000, 1000000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await execute("UPDATE customer_otps SET used = 1 WHERE email = ? AND used = 0", [email]);
    await execute(
      "INSERT INTO customer_otps (email, code, expires_at, used, attempts) VALUES (?, ?, ?, 0, 0)",
      [email, code, expiresAt]
    );

    const smtpReady = isSmtpConfigured();
    const mailResult = await sendCustomerOtpEmail(email, code);

    if (smtpReady && !mailResult.sent) {
      return NextResponse.json(
        {
          error: `Email delivery failed: ${
            mailResult.error || "Check SMTP_HOST, SMTP_USER, and SMTP_PASS in .env"
          }`,
        },
        { status: 500 }
      );
    }

    if (!mailResult.sent && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Email service is unavailable. Please contact support." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      emailSent: mailResult.sent,
      message: mailResult.sent
        ? `We sent a 6-digit verification code to ${email}. Please check your inbox or spam folder.`
        : `Dev preview (SMTP unconfigured) — verification code: ${code}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not send sign-in code" },
      { status: 500 }
    );
  }
}
