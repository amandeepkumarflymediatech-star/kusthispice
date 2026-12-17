import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { execute, query } from "@/lib/db";
import { verifySmtpConnection } from "@/lib/mailer";
import {
  ensureSeoPagesColumns,
  getSiteSettings,
  normalizeSeoRoutePath,
} from "@/lib/queries";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  await ensureSeoPagesColumns();
  const [settings, seoPages] = await Promise.all([
    getSiteSettings(),
    query("SELECT * FROM seo_pages ORDER BY route_path ASC"),
  ]);

  return NextResponse.json({ settings, seoPages });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    if (body.action === "test_smtp") {
      const result = await verifySmtpConnection();
      return NextResponse.json(result);
    }

    if (body.settings && typeof body.settings === "object") {
      for (const [key, val] of Object.entries(body.settings)) {
        await execute(
          `INSERT INTO site_settings (setting_key, setting_value, setting_group)
           VALUES (?, ?, 'general')
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [key, String(val ?? "")]
        );
      }
    }

    if (Array.isArray(body.seoPages)) {
      await ensureSeoPagesColumns();
      for (const s of body.seoPages) {
        if (!s.route_path) continue;
        await execute(
          `INSERT INTO seo_pages (route_path, page_title, meta_description, meta_keywords, og_title, og_description, og_image)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             page_title = VALUES(page_title),
             meta_description = VALUES(meta_description),
             meta_keywords = VALUES(meta_keywords),
             og_title = VALUES(og_title),
             og_description = VALUES(og_description),
             og_image = VALUES(og_image)`,
          [
            normalizeSeoRoutePath(s.route_path),
            s.page_title || "Kusthi Spice",
            s.meta_description || null,
            s.meta_keywords || null,
            s.og_title || null,
            s.og_description || null,
            s.og_image || null,
          ]
        );
      }
    }

    if (body.seoPage && body.seoPage.route_path) {
      await ensureSeoPagesColumns();
      const s = body.seoPage;
      const routePath = normalizeSeoRoutePath(s.route_path);
      await execute(
        `INSERT INTO seo_pages (route_path, page_title, meta_description, meta_keywords, og_title, og_description, og_image)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           page_title = VALUES(page_title),
           meta_description = VALUES(meta_description),
           meta_keywords = VALUES(meta_keywords),
           og_title = VALUES(og_title),
           og_description = VALUES(og_description),
           og_image = VALUES(og_image)`,
        [
          routePath,
          s.page_title || "Kusthi Spice",
          s.meta_description || null,
          s.meta_keywords || null,
          s.og_title || null,
          s.og_description || null,
          s.og_image || null,
        ]
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save settings" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const routePath = req.nextUrl.searchParams.get("route_path");
  if (!routePath) {
    return NextResponse.json({ error: "route_path is required" }, { status: 400 });
  }

  await execute("DELETE FROM seo_pages WHERE route_path = ?", [routePath]);
  return NextResponse.json({ ok: true });
}
