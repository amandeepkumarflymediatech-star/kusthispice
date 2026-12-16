import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isGoogleAuthConfigured } from "@/lib/customer-auth";
import { getSiteUrl } from "@/lib/seo";

export async function GET(req: NextRequest) {
  const siteUrl = getSiteUrl();
  const redirectPath = req.nextUrl.searchParams.get("redirect") || "/account";

  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(
      `${siteUrl}/login?error=google_not_configured`
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const callbackUrl = `${siteUrl}/api/auth/google/callback`;

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", callbackUrl);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("state", state);
  googleUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(googleUrl.toString());
  res.cookies.set("kusthi_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  res.cookies.set("kusthi_oauth_redirect", redirectPath.startsWith("/") ? redirectPath : "/account", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return res;
}
