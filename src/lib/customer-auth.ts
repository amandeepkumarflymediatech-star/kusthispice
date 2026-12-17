import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { execute, query } from "./db";

export const CUSTOMER_COOKIE_NAME = "kusthi_customer_token";

export interface CustomerSessionPayload {
  sub: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be set (min 16 chars) in production.");
    }
    return new TextEncoder().encode(
      "kusthi-spice-local-dev-only-customer-secret-do-not-use-in-prod"
    );
  }
  return new TextEncoder().encode(secret);
}

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export async function signCustomerToken(
  payload: CustomerSessionPayload
): Promise<string> {
  return new SignJWT({ ...payload, kind: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifyCustomerToken(
  token: string
): Promise<CustomerSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.email || payload.kind !== "customer") return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name || ""),
      avatarUrl: payload.avatarUrl ? String(payload.avatarUrl) : null,
    };
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<CustomerSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}

export async function ensureCustomerTables(): Promise<void> {
  await execute(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(140) NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      phone VARCHAR(40) NULL,
      password_hash VARCHAR(255) NULL,
      google_id VARCHAR(120) NULL,
      avatar_url VARCHAR(500) NULL,
      default_address VARCHAR(300) NULL,
      default_city VARCHAR(100) NULL,
      default_state VARCHAR(100) NULL,
      default_postal_code VARCHAR(30) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const cols = await query<{ Field: string }>("SHOW COLUMNS FROM customers");
  const colNames = new Set(cols.map((c) => c.Field));
  if (!colNames.has("google_id")) {
    await execute("ALTER TABLE customers ADD COLUMN google_id VARCHAR(120) NULL AFTER password_hash");
  }
  if (!colNames.has("avatar_url")) {
    await execute("ALTER TABLE customers ADD COLUMN avatar_url VARCHAR(500) NULL AFTER google_id");
  }

  await execute(`
    CREATE TABLE IF NOT EXISTS customer_otps (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      email VARCHAR(190) NOT NULL,
      code VARCHAR(12) NOT NULL,
      expires_at DATETIME NOT NULL,
      used TINYINT(1) NOT NULL DEFAULT 0,
      attempts INT UNSIGNED NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_customer_otps_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const otpCols = await query<{ Field: string }>("SHOW COLUMNS FROM customer_otps");
  const otpColNames = new Set(otpCols.map((c) => c.Field));
  if (!otpColNames.has("attempts")) {
    await execute("ALTER TABLE customer_otps ADD COLUMN attempts INT UNSIGNED NOT NULL DEFAULT 0 AFTER used");
  }
}
