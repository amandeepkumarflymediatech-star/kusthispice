import { NextRequest, NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/customer-auth";
import { finalizePaidOrder, getOrderDetailsBySessionId } from "@/lib/orders";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { OrderRecord } from "@/lib/types";

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!user || !domain) return "***";
  const prefix = user.slice(0, 2);
  return `${prefix}${"*".repeat(Math.max(2, user.length - 2))}@${domain}`;
}

function sanitizePublicOrder(order: OrderRecord | null, viewerEmail?: string | null) {
  if (!order) return null;
  const isOwner =
    Boolean(viewerEmail) &&
    viewerEmail!.toLowerCase() === order.customer_email.toLowerCase();
  return {
    order_number: order.order_number,
    customer_email: isOwner ? order.customer_email : maskEmail(order.customer_email),
    payment_status: order.payment_status,
    fulfillment_status: order.fulfillment_status,
    total_inr: order.total_inr,
    items: (order.items || []).map((i) => ({
      id: i.id,
      product_name: i.product_name,
      variant_label: i.variant_label,
      quantity: i.quantity,
      line_total_inr: i.line_total_inr,
    })),
  };
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id")?.trim();
  if (!sessionId || !sessionId.startsWith("cs_")) {
    return NextResponse.json({ error: "Missing or invalid session_id" }, { status: 400 });
  }

  try {
    const customer = await getCustomerSession();

    if (!isStripeConfigured()) {
      const order = await getOrderDetailsBySessionId(sessionId);
      return NextResponse.json({
        order: sanitizePublicOrder(order, customer?.email),
      });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;
      const order = await finalizePaidOrder(session.id, paymentIntentId);
      return NextResponse.json({
        paid: true,
        order: sanitizePublicOrder(order, customer?.email),
      });
    }

    const order = await getOrderDetailsBySessionId(sessionId);
    return NextResponse.json({
      paid: false,
      order: sanitizePublicOrder(order, customer?.email),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
