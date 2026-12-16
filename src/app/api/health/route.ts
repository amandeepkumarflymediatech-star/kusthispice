import { NextResponse } from "next/server";
import { checkDbHealth } from "@/lib/db";
import { isSmtpConfigured } from "@/lib/mailer";
import { isStripeConfigured } from "@/lib/stripe";

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json({
    db,
    stripeConfigured: isStripeConfigured(),
    smtpConfigured: isSmtpConfigured(),
  });
}
