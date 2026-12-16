import React from "react";
import { redirect } from "next/navigation";
import { CustomerAccountClient } from "@/components/CustomerAccountClient";
import { StoreShell } from "@/components/StoreShell";
import { getCustomerSession } from "@/lib/customer-auth";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/account",
    title: "My Account & Orders | Kusthi Spice",
    description: "View your Kusthi Spice orders, tracking numbers, and saved addresses.",
  });
}

export default async function AccountPage() {
  const session = await getCustomerSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <StoreShell>
      <CustomerAccountClient />
    </StoreShell>
  );
}
