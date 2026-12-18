export interface SiteSettingsMap {
  site_name: string;
  tagline: string;
  announcement_text: string;
  announcement_href: string;
  free_shipping_threshold: string;
  shipping_fee_inr: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  instagram_url: string;
  youtube_url: string;
  default_meta_title: string;
  default_meta_description: string;
  default_meta_keywords: string;
  default_og_image: string;
  global_head_scripts: string;
  global_footer_scripts: string;
  home_discover_cta_label: string;
  home_promo_enabled: string;
  home_promo_layout: string;
  home_showcase_heading: string;
  home_recipes_heading: string;
  [key: string]: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: number;
  meta_title: string | null;
  meta_description: string | null;
  product_count?: number;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  label: string;
  sku: string;
  price_inr: number;
  mrp_inr: number;
  stock: number;
  is_default: number;
  sort_order: number;
}

export interface Product {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  name: string;
  slug: string;
  subtitle: string | null;
  short_description: string | null;
  description: string | null;
  origin: string | null;
  heat_level: "none" | "mild" | "medium" | "hot" | "extra_hot";
  ingredients: string | null;
  culinary_uses: string | null;
  storage_info: string | null;
  badge: string | null;
  image_url: string;
  gallery_json: string[] | string | null;
  is_featured: number;
  is_bestseller: number;
  is_combo: number;
  is_active: number;
  rating_avg: number;
  review_count: number;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  variants: ProductVariant[];
}

export interface ProductReview {
  id: number;
  product_id: number;
  reviewer_name: string;
  reviewer_city: string | null;
  rating: number;
  title: string | null;
  comment: string;
  is_verified: number;
  is_approved: number;
  created_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string | null;
  badge: string | null;
  cta_label: string;
  cta_href: string;
  secondary_cta_label: string | null;
  secondary_cta_href: string | null;
  image_url: string;
  placement?: "hero" | "promo";
  sort_order: number;
  is_active: number;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author_name: string;
  read_time_minutes: number;
  tags: string | null;
  featured_product_slugs: string | null;
  is_published: number;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  created_at: string;
}

export interface Testimonial {
  id: number;
  customer_name: string;
  customer_role: string | null;
  quote: string;
  rating: number;
  product_name: string | null;
  image_url: string | null;
  video_url: string | null;
  is_active: number;
  sort_order: number;
}

export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discount_type: "percent" | "flat";
  discount_value: number;
  min_order_inr: number;
  max_discount_inr: number | null;
  is_active: number;
  expires_at: string | null;
}

export interface OrderItemRecord {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  variant_label: string;
  sku: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country: string;
  subtotal_inr: number;
  discount_inr: number;
  shipping_inr: number;
  total_inr: number;
  coupon_code: string | null;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  fulfillment_status: "placed" | "processing" | "shipped" | "delivered" | "cancelled";
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  tracking_number: string | null;
  notes: string | null;
  confirmation_email_sent: number;
  created_at: string;
  items?: OrderItemRecord[];
}

export interface CartItem {
  productId: number;
  variantId: number;
  slug: string;
  name: string;
  variantLabel: string;
  sku: string;
  price: number;
  mrp: number;
  imageUrl: string;
  quantity: number;
}
