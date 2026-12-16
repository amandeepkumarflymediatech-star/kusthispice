import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export default async function OrdersRedirectPage() {
  const session = await getCustomerSession();
  if (session) {
    redirect("/account");
  }
  redirect("/login?redirect=/account");
}
