import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { CustomerAuthClient } from "@/components/CustomerAuthClient";
import { getCustomerSession, isGoogleAuthConfigured } from "@/lib/customer-auth";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildPageMetadata({
    routePath: "/login",
    title: "Sign In or Create Account | Kusthi Spice",
    description: "Sign in with Google or email to view your Kusthi Spice orders and saved addresses.",
  });
}

export default async function CustomerLoginPage() {
  const session = await getCustomerSession();
  if (session) {
    redirect("/account");
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F7F7]" />}>
      <CustomerAuthClient googleEnabled={isGoogleAuthConfigured()} />
    </Suspense>
  );
}
