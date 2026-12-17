import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { execute } from "@/lib/db";
import { sendContactNotificationEmails } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  subject: z.string().min(2).max(200),
  message: z.string().min(10).max(3000),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`contact:${ip}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many messages submitted. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields accurately." },
        { status: 400 }
      );
    }

    const { name, email, phone, subject, message } = parsed.data;
    await execute(
      `INSERT INTO contact_messages (name, email, phone, subject, message, status)
       VALUES (?, ?, ?, ?, ?, 'new')`,
      [name.trim(), email.trim(), phone?.trim() || null, subject.trim(), message.trim()]
    );

    const mailResult = await sendContactNotificationEmails({
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    if (mailResult.error && !mailResult.adminSent && !mailResult.customerSent) {
      return NextResponse.json({
        ok: true,
        emailWarning: mailResult.error,
        message:
          "Your inquiry was saved to our desk, though email delivery had an issue (" +
          mailResult.error +
          ").",
      });
    }

    return NextResponse.json({
      ok: true,
      message: "Message sent! We have emailed you a confirmation and will reply shortly.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit contact form" },
      { status: 500 }
    );
  }
}
