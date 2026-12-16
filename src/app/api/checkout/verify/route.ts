import { NextRequest, NextResponse } from "next/server";
import { finalizePaidOrder, getOrderDetailsBySessionId } from "@/lib/orders";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id")?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session_id" }, { status: 400 });
  }

  try {
    if (!isStripeConfigured()) {
      const order = await getOrderDetailsBySessionId(sessionId);
      return NextResponse.json({ order });
    }

    const stripe = getStripe();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      const paymentIntentId =
        typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;
      const order = await finalizePaidOrder(session.id, paymentIntentId);
      return NextResponse.json({ paid: true, order });
    }

    const order = await getOrderDetailsBySessionId(sessionId);
    return NextResponse.json({ paid: false, order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
