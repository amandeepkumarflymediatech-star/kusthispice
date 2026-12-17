import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function getUploadDir(): string {
  return process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(process.cwd(), "public", "uploads");
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string[] }> }
) {
  try {
    const { filename } = await context.params;
    if (!Array.isArray(filename) || filename.length !== 1) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const rawName = decodeURIComponent(filename[0] || "");
    const safeName = path.basename(rawName);
    if (
      !safeName ||
      safeName !== rawName ||
      safeName.startsWith(".") ||
      !/^[a-zA-Z0-9._-]+$/.test(safeName)
    ) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_BY_EXT[ext];
    if (!contentType) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const uploadDir = path.resolve(getUploadDir());
    const targetPath = path.resolve(uploadDir, safeName);
    if (!targetPath.startsWith(`${uploadDir}${path.sep}`)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await fs.readFile(targetPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
