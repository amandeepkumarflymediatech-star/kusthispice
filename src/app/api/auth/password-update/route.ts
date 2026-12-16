import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { ensureCustomerTables, getCustomerSession } from "@/lib/customer-auth";
import { execute, queryOne } from "@/lib/db";

const schema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(120),
});

export async function POST(req: NextRequest) {
  const session = await getCustomerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    await ensureCustomerTables();
    const user = await queryOne<{ id: number; password_hash: string | null }>(
      "SELECT id, password_hash FROM customers WHERE id = ? LIMIT 1",
      [Number(session.sub)]
    );

    if (!user) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (user.password_hash) {
      if (!parsed.data.currentPassword) {
        return NextResponse.json(
          { error: "Please enter your current password." },
          { status: 400 }
        );
      }
      const match = await bcrypt.compare(parsed.data.currentPassword, user.password_hash);
      if (!match) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 401 }
        );
      }
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await execute("UPDATE customers SET password_hash = ? WHERE id = ?", [newHash, user.id]);

    return NextResponse.json({ ok: true, message: "Password updated successfully." });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update password" },
      { status: 500 }
    );
  }
}
