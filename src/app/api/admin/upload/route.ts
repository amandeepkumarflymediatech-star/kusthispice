import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";

const MAX_FILES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 30 * 1024 * 1024; // 30 MB

const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

const ALLOWED_VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);
const ALLOWED_VIDEO_MIME = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

function hasValidImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === ".png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (ext === ".webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

function hasValidVideoMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === ".mp4" || ext === ".mov") {
    const boxType = buf.subarray(4, 8).toString("ascii");
    return boxType === "ftyp" || boxType === "moov" || boxType === "wide" || boxType === "free";
  }
  if (ext === ".webm") {
    return (
      buf[0] === 0x1a &&
      buf[1] === 0x45 &&
      buf[2] === 0xdf &&
      buf[3] === 0xa3
    );
  }
  return false;
}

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
    if (rawEntries.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES} files can be uploaded at once.` },
        { status: 400 }
      );
    }

    const uploadDir = process.env.UPLOAD_DIR
      ? path.resolve(process.env.UPLOAD_DIR)
      : path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];

    for (const file of rawEntries) {
      const ext = path.extname(file.name).toLowerCase();
      const mime = (file.type || "").toLowerCase();
      const isImage = ALLOWED_IMAGE_EXT.has(ext) && ALLOWED_IMAGE_MIME.has(mime);
      const isVideo = ALLOWED_VIDEO_EXT.has(ext) && ALLOWED_VIDEO_MIME.has(mime);

      if (!isImage && !isVideo) {
        return NextResponse.json(
          {
            error: `Unsupported file "${file.name}". Upload JPG/PNG/WebP images or MP4/WebM/MOV videos.`,
          },
          { status: 400 }
        );
      }

      const maxAllowed = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size > maxAllowed) {
        return NextResponse.json(
          {
            error: `"${file.name}" exceeds the ${isVideo ? "30 MB video" : "5 MB image"} limit.`,
          },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const validMagic = isVideo
        ? hasValidVideoMagicBytes(buffer, ext)
        : hasValidImageMagicBytes(buffer, ext);
      if (!validMagic) {
        return NextResponse.json(
          { error: `Invalid or corrupted media file "${file.name}".` },
          { status: 400 }
        );
      }

      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
      await fs.writeFile(path.join(uploadDir, safeName), buffer);
      urls.push(`/api/uploads/${safeName}`);
    }

    return NextResponse.json({ url: urls[0], urls });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
