import { NextRequest, NextResponse } from "next/server";
import { getProducts, getPublishedBlogs } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (!q) {
    return NextResponse.json({ products: [], posts: [] });
  }
  const [products, allBlogs] = await Promise.all([
    getProducts({ search: q, limit: 8 }),
    getPublishedBlogs({ limit: 30 }),
  ]);
  const lower = q.toLowerCase();
  const posts = allBlogs
    .filter(
      (b) =>
        b.title.toLowerCase().includes(lower) ||
        b.excerpt.toLowerCase().includes(lower) ||
        (b.tags || "").toLowerCase().includes(lower)
    )
    .slice(0, 4);

  return NextResponse.json({ products, posts });
}
