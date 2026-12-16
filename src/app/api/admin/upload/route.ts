import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const rawEntries = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((item): item is File => item instanceof File && item.size > 0);

    if (rawEntries.length === 0) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];
    const stamp = Date.now();

    for (let idx = 0; idx < rawEntries.length; idx++) {
      const file = rawEntries[idx];
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const ext = path.extname(file.name) || ".png";
      const safeBase = file.name
        .replace(ext, "")
        .replace(/[^a-zA-Z0-9.-]/g, "_");
      const safeName = `${stamp}-${idx + 1}-${safeBase}${ext}`;
      await fs.writeFile(path.join(uploadDir, safeName), buffer);
      urls.push(`/uploads/${safeName}`);
    }

    return NextResponse.json({ url: urls[0], urls });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
