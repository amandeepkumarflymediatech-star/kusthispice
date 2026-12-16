import { NextRequest, NextResponse } from "next/server";
import { getOrderByNumberAndEmail } from "@/lib/queries";

export async function GET(req: NextRequest) {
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
