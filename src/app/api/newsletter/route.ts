import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { execute } from "@/lib/db";
import { sendNewsletterWelcomeEmail } from "@/lib/mailer";

const schema = z.object({
  email: z.string().email(),
  name: z.string().max(100).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const name = parsed.data.name?.trim() || null;

    await execute(
      `INSERT INTO newsletter_subscribers (email, name, is_active)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE is_active = 1, name = COALESCE(VALUES(name), name)`,
      [email, name]
    );

    await sendNewsletterWelcomeEmail(email, name);

    return NextResponse.json({
      ok: true,
      message: "Subscribed! Check your inbox for your KUSTHI10 welcome code.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription failed" },
      { status: 500 }
    );
  }
}
