import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumberAndEmail } from "@/lib/queries";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const ipLimit = checkRateLimit(`order-track:${ip}`, 20, 15 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many tracking lookups. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } }
    );
  }

  const orderNumber = req.nextUrl.searchParams.get("orderNumber")?.trim() || "";
  const email = req.nextUrl.searchParams.get("email")?.trim() || "";

  if (!orderNumber || !email) {
    return NextResponse.json(
      { error: "Provide both order number and email." },
      { status: 400 }
    );
  }

  const order = await getOrderByNumberAndEmail(orderNumber, email);
  if (!order) {
    return NextResponse.json(
      { error: "No matching order found for that number and email." },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
