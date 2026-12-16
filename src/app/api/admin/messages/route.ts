import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [messages, subscribers] = await Promise.all([
    query("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100"),
    query("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 200"),
  ]);

  return NextResponse.json({ messages, subscribers });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id, status } = await req.json();
  await execute("UPDATE contact_messages SET status = ? WHERE id = ?", [status, Number(id)]);
  return NextResponse.json({ ok: true });
}
