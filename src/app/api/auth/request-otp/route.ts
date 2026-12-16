import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { ensureCustomerTables } from "@/lib/customer-auth";
import { execute } from "@/lib/db";
import { isSmtpConfigured, sendCustomerOtpEmail } from "@/lib/mailer";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await ensureCustomerTables();

    const email = parsed.data.email.trim().toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await execute("UPDATE customer_otps SET used = 1 WHERE email = ? AND used = 0", [email]);
    await execute(
      "INSERT INTO customer_otps (email, code, expires_at, used) VALUES (?, ?, ?, 0)",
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

    return NextResponse.json({
      ok: true,
      emailSent: mailResult.sent,
      message: mailResult.sent
        ? `We sent a 6-digit verification code to ${email}. Please check your inbox or spam folder.`
        : `SMTP is not configured yet—use this verification code: ${code}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not send sign-in code" },
      { status: 500 }
    );
  }
}
