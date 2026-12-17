import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [messages, subscribers] = await Promise.all([
    query("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200"),
    query("SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 300"),
  ]);

  return NextResponse.json({ messages, subscribers });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    if (body.kind === "subscriber") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json({ error: "Email is required" }, { status: 400 });
      }
      await execute(
        "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
        [email]
      );
      return NextResponse.json({ ok: true });
    }

    await execute(
      "INSERT INTO contact_messages (name, email, subject, message, status) VALUES (?, ?, ?, ?, ?)",
      [
        body.name,
        body.email,
        body.subject || "Admin Note",
        body.message,
        body.status || "new",
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save record" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!id) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    if (body.kind === "subscriber") {
      await execute("UPDATE newsletter_subscribers SET email = ? WHERE id = ?", [
        String(body.email || "").trim().toLowerCase(),
        id,
      ]);
      return NextResponse.json({ ok: true });
    }

    await execute(
      `UPDATE contact_messages SET
        name = COALESCE(?, name),
        email = COALESCE(?, email),
        status = COALESCE(?, status),
        subject = COALESCE(?, subject),
        message = COALESCE(?, message)
       WHERE id = ?`,
      [
        body.name ?? null,
        body.email ?? null,
        body.status ?? null,
        body.subject ?? null,
        body.message ?? null,
        id,
      ]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update record" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const kind = req.nextUrl.searchParams.get("kind") || "message";
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  if (kind === "subscriber") {
    await execute("DELETE FROM newsletter_subscribers WHERE id = ?", [id]);
  } else {
    await execute("DELETE FROM contact_messages WHERE id = ?", [id]);
  }
  return NextResponse.json({ ok: true });
}
