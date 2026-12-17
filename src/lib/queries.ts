import { query, queryOne } from "./db";
import type {
  Banner,
  BlogPost,
  Category,
  Coupon,
  OrderItemRecord,
  OrderRecord,
  Product,
  ProductReview,
  ProductVariant,
  SiteSettingsMap,
  Testimonial,
} from "./types";

const DEFAULT_SETTINGS: SiteSettingsMap = {
  site_name: "Kusthi Spice",
  tagline: "Strength in Every Pinch. Purity in Every Harvest.",
  announcement_text:
    "Free pan-India shipping above ₹499 · Use code KUSTHI10 for 10% off your first order",
  announcement_href: "/shop",
  free_shipping_threshold: "499",
  shipping_fee_inr: "49",
  contact_email: "care@kusthispice.com",
  contact_phone: "+91 98765 43210",
  contact_address: "42 Akhada Spice Lane, Old Delhi & Kochi Sourcing Hub, India",
  instagram_url: "https://instagram.com/kusthispice",
  youtube_url: "https://youtube.com/@kusthispice",
  default_meta_title:
    "Kusthi Spice | Artisanal Single-Origin Indian Spices, Blends & Gourmet Seasonings",
  default_meta_description:
    "Shop lab-tested, cold-ground single-origin Indian spices, Akhada strength blends, gourmet sprinklers, and authentic masalas crafted for everyday purity.",
  default_meta_keywords:
    "indian spices, artisanal masala, whole spices, garam masala, gourmet seasonings, kusthi spice",
  default_og_image: "/images/hero-spices.svg",
  home_discover_enabled: "true",
  home_discover_title: "Discover Your Next Favourite",
  home_discover_default_tab_label: "Bestsellers",
  home_discover_default_filter: "bestseller",
  home_discover_limit: "8",
  home_discover_cta_label: "View All",
  home_showcase_heading: "Grind, Roast, Savour",
  home_recipes_heading: "Cook with Kusthi",
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  try {
    const rows = await query<{ setting_key: string; setting_value: string | null }>(
      "SELECT setting_key, setting_value FROM site_settings"
    );
    const map: SiteSettingsMap = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
      if (r.setting_value !== null) {
        map[r.setting_key] = r.setting_value;
      }
    }
    return map;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getActiveCategories(): Promise<Category[]> {
  try {
    return await query<Category>(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       WHERE c.is_active = 1
       GROUP BY c.id
       ORDER BY c.sort_order ASC, c.id ASC`
    );
  } catch {
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    return await queryOne<Category>(
      "SELECT * FROM categories WHERE slug = ? AND is_active = 1 LIMIT 1",
      [slug]
    );
  } catch {
    return null;
  }
}

async function attachVariants(products: Omit<Product, "variants">[]): Promise<Product[]> {
  if (products.length === 0) return [];
  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => "?").join(",");
  const variants = await query<ProductVariant>(
    `SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    ids
  );
  const map = new Map<number, ProductVariant[]>();
  for (const v of variants) {
    const arr = map.get(v.product_id) || [];
    arr.push(v);
    map.set(v.product_id, arr);
  }
  return products.map((p) => ({
    ...p,
    variants: map.get(p.id) || [],
  }));
}

export async function getProducts(filters?: {
  categorySlug?: string;
  featured?: boolean;
  bestseller?: boolean;
  combo?: boolean;
  heat?: string;
  search?: string;
  sort?: string;
  limit?: number;
  includeInactive?: boolean;
}): Promise<Product[]> {
  try {
    const where: string[] = [];
    const params: unknown[] = [];

    if (!filters?.includeInactive) {
      where.push("p.is_active = 1");
    }
    if (filters?.categorySlug) {
      where.push("c.slug = ?");
      params.push(filters.categorySlug);
    }
    if (filters?.featured) {
      where.push("p.is_featured = 1");
    }
    if (filters?.bestseller) {
      where.push("p.is_bestseller = 1");
    }
    if (filters?.combo) {
      where.push("p.is_combo = 1");
    }
    if (filters?.heat && filters.heat !== "all") {
      where.push("p.heat_level = ?");
      params.push(filters.heat);
    }
    if (filters?.search) {
      where.push(
        "(p.name LIKE ? OR p.subtitle LIKE ? OR p.short_description LIKE ? OR p.origin LIKE ?)"
      );
      const like = `%${filters.search}%`;
      params.push(like, like, like, like);
    }

    let orderBy = "p.is_bestseller DESC, p.is_featured DESC, p.id DESC";
    if (filters?.sort === "newest") {
      orderBy = "p.created_at DESC";
    } else if (filters?.sort === "rating") {
      orderBy = "p.rating_avg DESC, p.review_count DESC";
    } else if (filters?.sort === "price_asc") {
      orderBy = "(SELECT MIN(pv.price_inr) FROM product_variants pv WHERE pv.product_id = p.id) ASC";
    } else if (filters?.sort === "price_desc") {
      orderBy = "(SELECT MIN(pv.price_inr) FROM product_variants pv WHERE pv.product_id = p.id) DESC";
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const limitClause = filters?.limit ? `LIMIT ${Number(filters.limit)}` : "";

    const rows = await query<Omit<Product, "variants">>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY ${orderBy}
       ${limitClause}`,
      params
    );

    return attachVariants(rows);
  } catch {
    return [];
  }
}

export async function getProductBySlug(slugOrId: string): Promise<Product | null> {
  try {
    const isNumericId = /^\d+$/.test(slugOrId);
    const row = await queryOne<Omit<Product, "variants">>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE ${isNumericId ? "p.id = ?" : "p.slug = ?"} AND p.is_active = 1
       LIMIT 1`,
      [isNumericId ? Number(slugOrId) : slugOrId]
    );
    if (!row) return null;
    const [withVariants] = await attachVariants([row]);
    return withVariants;
  } catch {
    return null;
  }
}

export async function getProductReviews(productId: number): Promise<ProductReview[]> {
  try {
    return await query<ProductReview>(
      "SELECT * FROM product_reviews WHERE product_id = ? AND is_approved = 1 ORDER BY created_at DESC",
      [productId]
    );
  } catch {
    return [];
  }
}

export async function getActiveBanners(): Promise<Banner[]> {
  try {
    return await query<Banner>(
      "SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    );
  } catch {
    return [];
  }
}

export async function getActiveTestimonials(): Promise<Testimonial[]> {
  try {
    return await query<Testimonial>(
      "SELECT * FROM testimonials WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    );
  } catch {
    return [];
  }
}

export async function getPublishedBlogs(options?: {
  category?: string;
  limit?: number;
  includeDrafts?: boolean;
}): Promise<BlogPost[]> {
  try {
    const where: string[] = [];
    const params: unknown[] = [];
    if (!options?.includeDrafts) {
      where.push("is_published = 1");
    }
    if (options?.category && options.category !== "All") {
      where.push("category = ?");
      params.push(options.category);
    }
    const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const limitSql = options?.limit ? `LIMIT ${Number(options.limit)}` : "";
    return await query<BlogPost>(
      `SELECT * FROM blog_posts ${whereSql} ORDER BY COALESCE(published_at, created_at) DESC ${limitSql}`,
      params
    );
  } catch {
    return [];
  }
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  try {
    return await queryOne<BlogPost>(
      "SELECT * FROM blog_posts WHERE slug = ? AND is_published = 1 LIMIT 1",
      [slug]
    );
  } catch {
    return null;
  }
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const clean = slugs.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) return [];
  try {
    const placeholders = clean.map(() => "?").join(",");
    const rows = await query<Omit<Product, "variants">>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.slug IN (${placeholders}) AND p.is_active = 1`,
      clean
    );
    return attachVariants(rows);
  } catch {
    return [];
  }
}

export async function getSeoPageOverride(routePath: string) {
  try {
    return await queryOne<{
      route_path: string;
      page_title: string;
      meta_description: string | null;
      meta_keywords: string | null;
      og_image: string | null;
    }>("SELECT * FROM seo_pages WHERE route_path = ? LIMIT 1", [routePath]);
  } catch {
    return null;
  }
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  try {
    return await queryOne<Coupon>(
      `SELECT * FROM coupons
       WHERE UPPER(code) = UPPER(?)
         AND is_active = 1
         AND (expires_at IS NULL OR expires_at > NOW())
       LIMIT 1`,
      [code.trim()]
    );
  } catch {
    return null;
  }
}

export async function getOrderByNumberAndEmail(
  orderNumber: string,
  email: string
): Promise<OrderRecord | null> {
  try {
    const order = await queryOne<OrderRecord>(
      `SELECT * FROM orders
       WHERE UPPER(order_number) = UPPER(?) AND LOWER(customer_email) = LOWER(?)
       LIMIT 1`,
      [orderNumber.trim(), email.trim()]
    );
    if (!order) return null;
    const items = await query<OrderItemRecord>(
      "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
      [order.id]
    );
    return { ...order, items };
  } catch {
    return null;
  }
}
