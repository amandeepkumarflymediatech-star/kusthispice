import { NextRequest, NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE_NAME,
  ensureCustomerTables,
  isGoogleAuthConfigured,
  signCustomerToken,
} from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";
import { getSiteUrl } from "@/lib/seo";

export async function GET(req: NextRequest) {
  const siteUrl = getSiteUrl();
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const oauthError = req.nextUrl.searchParams.get("error");

  const savedState = req.cookies.get("kusthi_oauth_state")?.value;
  const redirectPath = req.cookies.get("kusthi_oauth_redirect")?.value || "/account";

  if (oauthError || !code || !state || !savedState || state !== savedState) {
    return NextResponse.redirect(`${siteUrl}/login?error=google_auth_failed`);
  }

  if (!isGoogleAuthConfigured()) {
    return NextResponse.redirect(`${siteUrl}/login?error=google_not_configured`);
  }

  try {
    const callbackUrl = `${siteUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${siteUrl}/login?error=google_token_failed`);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${siteUrl}/login?error=google_token_failed`);
    }

    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${siteUrl}/login?error=google_profile_failed`);
    }

    const profile = (await userRes.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
      picture?: string;
    };

    if (!profile.email || !profile.sub || profile.email_verified === false) {
      return NextResponse.redirect(`${siteUrl}/login?error=google_profile_failed`);
    }

    await ensureCustomerTables();
    const email = profile.email.trim().toLowerCase();
    const displayName = profile.name?.trim() || email.split("@")[0];
    const avatarUrl = profile.picture || null;

    let customer = await queryOne<{ id: number; name: string | null; email: string }>(
      "SELECT id, name, email FROM customers WHERE email = ? LIMIT 1",
      [email]
    );

    if (!customer) {
      const insertRes = await execute(
        "INSERT INTO customers (name, email, google_id, avatar_url) VALUES (?, ?, ?, ?)",
        [displayName, email, profile.sub, avatarUrl]
      );
      customer = { id: insertRes.insertId, name: displayName, email };
    } else {
      await execute(
        `UPDATE customers
         SET google_id = ?, avatar_url = COALESCE(?, avatar_url), name = COALESCE(NULLIF(name, ''), ?)
         WHERE id = ?`,
        [profile.sub, avatarUrl, displayName, customer.id]
      );
    }

    const jwt = await signCustomerToken({
      sub: String(customer.id),
      email: customer.email,
      name: customer.name || displayName,
      avatarUrl,
    });

    const safePath = /^\/(?![\/\\])[^\s\\]*$/.test(redirectPath) ? redirectPath : "/account";
    const destination = `${siteUrl}${safePath}`;
    const res = NextResponse.redirect(destination);

    res.cookies.set(CUSTOMER_COOKIE_NAME, jwt, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    res.cookies.delete("kusthi_oauth_state");
    res.cookies.delete("kusthi_oauth_redirect");

    return res;
  } catch (err) {
    console.error("[Google OAuth callback error]", err);
    return NextResponse.redirect(`${siteUrl}/login?error=google_auth_failed`);
  }
}
