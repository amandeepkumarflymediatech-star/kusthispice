import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "kusthi_admin_token";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "superadmin" | "editor";
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "kusthi-spice-fallback-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.email) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name || "Admin"),
      role: (payload.role as "superadmin" | "editor") || "superadmin",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
