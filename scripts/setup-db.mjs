import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnv();

const host = process.env.MYSQL_HOST || "127.0.0.1";
const port = Number(process.env.MYSQL_PORT || 3306);
const user = process.env.MYSQL_USER || "root";
const password = process.env.MYSQL_PASSWORD || "";
const database = process.env.MYSQL_DATABASE || "kusthispice";

async function main() {
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
    allowPublicKeyRetrieval: process.env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL !== "false",
  });

  console.log(`Connected to MySQL at ${host}:${port} as ${user}`);

  const schemaSql = fs.readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8");
  await connection.query(schemaSql);
  await connection.query(`USE \`${database}\``);
  console.log("Schema ensured.");

  // Seed admin user
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@kusthispice.com";
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD || "ChangeMe123!";
  const hash = await bcrypt.hash(adminPass, 10);
  await connection.execute(
    `INSERT INTO admin_users (name, email, password_hash, role)
     VALUES (?, ?, ?, 'superadmin')
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ["Kusthi Admin", adminEmail, hash]
  );

  // Seed site settings
  const settings = [
    ["site_name", "Kusthi Spice", "general"],
    ["tagline", "Strength in Every Pinch. Purity in Every Harvest.", "general"],
    ["announcement_text", "Free pan-India shipping above ₹499 · Use code KUSTHI10 for 10% off your first order", "general"],
    ["announcement_href", "/shop", "general"],
    ["free_shipping_threshold", "499", "shipping"],
    ["shipping_fee_inr", "49", "shipping"],
    ["contact_email", "care@kusthispice.com", "contact"],
    ["contact_phone", "+91 98765 43210", "contact"],
    ["contact_address", "42 Akhada Spice Lane, Old Delhi & Kochi Sourcing Hub, India", "contact"],
    ["instagram_url", "https://instagram.com/kusthispice", "social"],
    ["youtube_url", "https://youtube.com/@kusthispice", "social"],
    ["default_meta_title", "Kusthi Spice | Artisanal Single-Origin Indian Spices, Blends & Gourmet Seasonings", "seo"],
    ["default_meta_description", "Shop lab-tested, cold-ground single-origin Indian spices, Akhada strength blends, gourmet sprinklers, and authentic masalas crafted for everyday purity.", "seo"],
    ["default_meta_keywords", "indian spices, artisanal masala, whole spices, garam masala, gourmet seasonings, kusthi spice", "seo"],
    ["default_og_image", "/images/hero-spices.svg", "seo"],
  ];

  for (const [key, val, grp] of settings) {
    await connection.execute(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = COALESCE(setting_value, VALUES(setting_value))`,
      [key, val, grp]
    );
  }

  // Seed categories
  const categories = [
    ["Signature Masalas", "signature-masalas", "Stone-inspired, slow-roasted heirloom Indian masala blends crafted in small batches.", "/images/spice-jar-studio.svg", 1, "Signature Indian Masalas | Kusthi Spice", "Buy small-batch Garam Masala, Biryani Masala, and royal tandoori spice blends."],
    ["Whole Spices", "whole-spices", "Handpicked single-origin whole spices locked with natural essential oils.", "/images/hero-spices.svg", 2, "Single-Origin Whole Spices | Kusthi Spice", "Explore Idukki Green Cardamom, Malabar Black Pepper, and Nagauri Cumin."],
    ["Powdered Essentials", "powdered-essentials", "Cold-ground pure single spices with high curcumin, vivid color, and zero fillers.", "/images/spice-jar-studio.svg", 3, "Cold-Ground Spice Powders | Kusthi Spice", "Pure Kashmiri Chilli, Salem Turmeric, and Roasted Coriander powders."],
    ["Global Seasonings", "global-seasonings", "Chef-crafted sprinklers and dry marinades for grills, pastas, eggs, and bowls.", "/images/recipe-biryani.svg", 4, "Gourmet Seasonings & Sprinklers | Kusthi Spice", "Malai Tikka, Peri Peri, Smoked Garlic, and Mediterranean Herb sprinklers."],
    ["Akhada Combos", "akhada-combos", "Curated multi-pack kitchen kits and celebratory gift boxes at special bundle savings.", "/images/hero-spices.svg", 5, "Curated Spice Combos & Gift Sets | Kusthi Spice", "Save up to 20% with Kusthi Spice signature masala and seasoning bundles."],
    ["Herbal Infusions", "herbal-infusions", "Energizing traditional spice kadha, spiced lemonades, and haldi-pepper wellness blends.", "/images/spice-jar-studio.svg", 6, "Spiced Wellness Infusions | Kusthi Spice", "Traditional Indian wellness blends with Lakadong turmeric, ginger, and tulsi."]
  ];

  for (const c of categories) {
    await connection.execute(
      `INSERT INTO categories (name, slug, description, image_url, sort_order, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description)`,
      c
    );
  }

  const [catRows] = await connection.query("SELECT id, slug FROM categories");
  const catMap = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));

  // Seed products
  const products = [
    {
      cat: "signature-masalas",
      name: "Akhada Royal Garam Masala",
      slug: "akhada-royal-garam-masala",
      subtitle: "19-Spice Slow-Roasted Heritage Blend",
      short_description: "A muscular, deeply aromatic 19-spice garam masala roasted slowly in cast-iron pans for rich gravies and dals.",
      description: "Crafted from a time-tested North Indian wrestling kitchen recipe, our Akhada Royal Garam Masala balances warmth, sweetness, and fiery depth. Each spice is sun-cured, dry-roasted separately at controlled temperatures, and cold-milled to preserve delicate volatile oils.",
      origin: "Kerala, Rajasthan & Himachal",
      heat_level: "medium",
      ingredients: "Green Cardamom, Black Cardamom, Malabar Black Pepper, Cloves, Ceylon Cinnamon, Nutmeg, Mace, Star Anise, Shahi Jeera, Bay Leaf, Coriander Seeds, Fennel, Dry Ginger.",
      culinary_uses: "Finish slow-cooked dals, paneer makhani, koftas, roasted root vegetables, and meat curries with 1/2 tsp just before serving.",
      storage_info: "Store in an airtight glass jar away from direct sunlight and moisture. Best within 12 months.",
      badge: "Bestseller",
      image_url: "/images/spice-jar-studio.svg",
      gallery_json: JSON.stringify(["/images/spice-jar-studio.svg", "/images/hero-spices.svg", "/images/recipe-biryani.svg"]),
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      rating_avg: 4.9,
      review_count: 142,
      variants: [
        { label: "100g Glass Jar", sku: "KS-GRM-100", price: 249, mrp: 299, stock: 80, is_default: 1 },
        { label: "200g Zip Pouch", sku: "KS-GRM-200", price: 429, mrp: 520, stock: 55, is_default: 0 },
        { label: "500g Chef Pack", sku: "KS-GRM-500", price: 949, mrp: 1150, stock: 25, is_default: 0 }
      ]
    },
    {
      cat: "powdered-essentials",
      name: "Lakadong High-Curcumin Turmeric",
      slug: "lakadong-high-curcumin-turmeric",
      subtitle: "Single-Origin Meghalaya Golden Haldi (7%+ Curcumin)",
      short_description: "Harvested from the Jaintia Hills of Meghalaya with naturally elevated curcumin and earthy floral warmth.",
      description: "Unlike commercial blends dyed for color, Kusthi Lakadong Turmeric delivers an authentic deep-amber hue and over 7% natural curcumin content. Cold-ground below 35°C so every spoonful supports immunity, recovery, and vibrant everyday cooking.",
      origin: "Lakadong, Meghalaya",
      heat_level: "none",
      ingredients: "100% Pure Single-Origin Lakadong Turmeric Rhizomes.",
      culinary_uses: "Ideal for daily sabzis, golden milk (haldi doodh), lentil tadkas, marinades, and wellness shots.",
      storage_info: "Keep sealed in a cool dry pantry.",
      badge: "7%+ Curcumin",
      image_url: "/images/spice-jar-studio.svg",
      gallery_json: JSON.stringify(["/images/spice-jar-studio.svg", "/images/hero-spices.svg"]),
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      rating_avg: 4.95,
      review_count: 198,
      variants: [
        { label: "150g Jar", sku: "KS-TUR-150", price: 219, mrp: 265, stock: 95, is_default: 1 },
        { label: "300g Pouch", sku: "KS-TUR-300", price: 389, mrp: 475, stock: 60, is_default: 0 }
      ]
    },
    {
      cat: "whole-spices",
      name: "Tellicherry Bold Black Pepper",
      slug: "tellicherry-bold-black-pepper",
      subtitle: "TGSEB Grade Single-Estate Malabar Peppercorns",
      short_description: "Extra-bold late-harvest Malabar peppercorns packed with citrusy piperine bite and woody aroma.",
      description: "Picked just as the berries begin to ripen on shaded Wayanad vines, Tellicherry Garbled Special Extra Bold (TGSEB) peppercorns are prized by chefs worldwide for complex warmth rather than flat heat.",
      origin: "Wayanad & Malabar, Kerala",
      heat_level: "hot",
      ingredients: "100% Whole Tellicherry Black Peppercorns (TGSEB).",
      culinary_uses: "Crack fresh over steaks, paneer tikka, rasam, eggs, bone broths, and creamy sauces.",
      storage_info: "Store whole in an airtight mill or jar for up to 24 months.",
      badge: "Chef Pick",
      image_url: "/images/hero-spices.svg",
      gallery_json: JSON.stringify(["/images/hero-spices.svg", "/images/spice-jar-studio.svg"]),
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      rating_avg: 4.88,
      review_count: 87,
      variants: [
        { label: "100g Grinder Mill", sku: "KS-PEP-100G", price: 299, mrp: 350, stock: 70, is_default: 1 },
        { label: "250g Refill Pouch", sku: "KS-PEP-250P", price: 549, mrp: 650, stock: 40, is_default: 0 }
      ]
    },
    {
      cat: "global-seasonings",
      name: "Smoked Malai Tikka Seasoning",
      slug: "smoked-malai-tikka-seasoning",
      subtitle: "Creamy Cardamom, Mace & Roasted Garlic Rub",
      short_description: "Restaurant-style Mughlai malai tikka flavor in seconds—zero artificial MSG or anti-caking agents.",
      description: "Blended with roasted garlic, white pepper, green cardamom, fenugreek leaves, and delicate smoky notes, this versatile sprinkler turns paneer, chicken, mushrooms, or roasted cauliflower into tandoor-worthy bites on a simple tawa or air-fryer.",
      origin: "Crafted in India",
      heat_level: "mild",
      ingredients: "Roasted Garlic, White Pepper, Kasuri Methi, Green Cardamom, Mace, Nutmeg, Rock Salt, Dried Cream Powder, Lemon Peel.",
      culinary_uses: "Whisk 2 tbsp into hung curd or olive oil as a 20-minute marinade, or sprinkle over grilled corn and fries.",
      storage_info: "Shake well before use. Keep lid tightly closed.",
      badge: "Customer Fav",
      image_url: "/images/recipe-biryani.svg",
      gallery_json: JSON.stringify(["/images/recipe-biryani.svg", "/images/spice-jar-studio.svg"]),
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      rating_avg: 4.85,
      review_count: 114,
      variants: [
        { label: "90g Sprinkler Jar", sku: "KS-MLT-90", price: 199, mrp: 249, stock: 110, is_default: 1 },
        { label: "180g Value Jar", sku: "KS-MLT-180", price: 349, mrp: 429, stock: 50, is_default: 0 }
      ]
    },
    {
      cat: "powdered-essentials",
      name: "Pampore Kashmiri Red Chilli",
      slug: "pampore-kashmiri-red-chilli",
      subtitle: "Vibrant Crimson Hue · Gentle Fruity Warmth",
      short_description: "Pure stemless Kashmiri Lal Mirch ground cold for dramatic natural red color without overpowering heat.",
      description: "Sourced from heirloom growers, our Kashmiri Chilli powder gives curries, rogan josh, and tandoori marinades an irresistible ruby finish with sweet, smoky undertones.",
      origin: "Kashmir & Byadgi Belt",
      heat_level: "medium",
      ingredients: "100% Pure Stemless Kashmiri Red Chillies.",
      culinary_uses: "Essential for Pav Bhaji, Butter Chicken, Rogan Josh, and tempering oils.",
      storage_info: "Refrigerate or keep in a cool dark cupboard to retain deep crimson pigment.",
      badge: "No Added Color",
      image_url: "/images/spice-jar-studio.svg",
      gallery_json: JSON.stringify(["/images/spice-jar-studio.svg", "/images/hero-spices.svg"]),
      is_featured: 1,
      is_bestseller: 0,
      is_combo: 0,
      rating_avg: 4.82,
      review_count: 76,
      variants: [
        { label: "100g Jar", sku: "KS-KRC-100", price: 189, mrp: 225, stock: 85, is_default: 1 },
        { label: "250g Pouch", sku: "KS-KRC-250", price: 399, mrp: 480, stock: 45, is_default: 0 }
      ]
    },
    {
      cat: "signature-masalas",
      name: "Shahi Hyderabadi Biryani Masala",
      slug: "shahi-hyderabadi-biryani-masala",
      subtitle: "Saffron, Rose Petal & Stone Flower Blend",
      short_description: "Aromatic royal dum-biryani blend layered with rose petals, dagad phool, and shahi jeera.",
      description: "Engineered to perfume long-grain basmati rice from bottom to top during dum cooking. Just two tablespoons transform layered rice, vegetables, or marinated meats into a celebratory feast.",
      origin: "Deccan & Kerala Spices",
      heat_level: "medium",
      ingredients: "Shahi Jeera, Green Cardamom, Stone Flower (Dagad Phool), Rose Petals, Cinnamon, Cloves, Mace, Saffron Notes, Bay Leaf.",
      culinary_uses: "Use 2 tbsp per 500g basmati rice in dum biryani, tahari, or spiced pulao.",
      storage_info: "Seal tightly after every scoop.",
      badge: "Artisanal",
      image_url: "/images/recipe-biryani.svg",
      gallery_json: JSON.stringify(["/images/recipe-biryani.svg", "/images/hero-spices.svg"]),
      is_featured: 1,
      is_bestseller: 0,
      is_combo: 0,
      rating_avg: 4.92,
      review_count: 64,
      variants: [
        { label: "100g Jar", sku: "KS-BIR-100", price: 239, mrp: 289, stock: 65, is_default: 1 },
        { label: "200g Pouch", sku: "KS-BIR-200", price: 419, mrp: 499, stock: 35, is_default: 0 }
      ]
    },
    {
      cat: "global-seasonings",
      name: "Fiery Peri Peri & Citrus Rub",
      slug: "fiery-peri-peri-citrus-rub",
      subtitle: "African Bird's Eye Chilli, Oregano & Smoked Paprika",
      short_description: "Zesty, punchy peri-peri sprinkler for grilled skewers, crispy fries, wraps, and roasted nuts.",
      description: "Balanced with sun-dried garlic, lemon zest, smoked paprika, and authentic bird's eye chilli for bold heat that doesn't mask flavor.",
      origin: "Global Spice Craft",
      heat_level: "hot",
      ingredients: "Bird's Eye Chilli, Smoked Paprika, Garlic Powder, Onion Flakes, Oregano, Lemon Peel, Sea Salt.",
      culinary_uses: "Dust over hot fries, grilled chicken, paneer wraps, avocado toast, or roasted makhana.",
      storage_info: "Keep away from steam while shaking.",
      badge: "Spicy Hit",
      image_url: "/images/spice-jar-studio.svg",
      gallery_json: JSON.stringify(["/images/spice-jar-studio.svg"]),
      is_featured: 0,
      is_bestseller: 1,
      is_combo: 0,
      rating_avg: 4.79,
      review_count: 58,
      variants: [
        { label: "85g Sprinkler", sku: "KS-PER-85", price: 179, mrp: 215, stock: 90, is_default: 1 }
      ]
    },
    {
      cat: "akhada-combos",
      name: "The Kusthi Kitchen Master Box (4 Jars)",
      slug: "kusthi-kitchen-master-box",
      subtitle: "Garam Masala + Lakadong Turmeric + Kashmiri Chilli + Malabar Pepper",
      short_description: "Our signature 4-jar foundational pantry upgrade in a gold-embossed keepsake box. Save 18%.",
      description: "Designed for serious home cooks and thoughtful gifting, the Kusthi Kitchen Master Box brings together our four most-awarded single-origin and heirloom spices in reusable airtight glass jars.",
      origin: "Pan-India Single Origins",
      heat_level: "medium",
      ingredients: "4 Full-Size Jars: Akhada Garam Masala (100g), Lakadong Turmeric (150g), Kashmiri Red Chilli (100g), Tellicherry Pepper Grinder (100g).",
      culinary_uses: "Everything required for daily Indian cooking, marinades, and finishing.",
      storage_info: "Store jars in cool pantry; reuse jars indefinitely.",
      badge: "Save 18%",
      image_url: "/images/hero-spices.svg",
      gallery_json: JSON.stringify(["/images/hero-spices.svg", "/images/spice-jar-studio.svg"]),
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 1,
      rating_avg: 4.96,
      review_count: 129,
      variants: [
        { label: "4-Jar Gift Box (450g)", sku: "KS-BOX-450", price: 799, mrp: 975, stock: 45, is_default: 1 }
      ]
    },
    {
      cat: "herbal-infusions",
      name: "Pehlwan Golden Haldi-Pepper Elixir",
      slug: "pehlwan-golden-haldi-pepper-elixir",
      subtitle: "Lakadong Turmeric, Malabar Pepper, Ashwagandha & Ginger",
      short_description: "Traditional akhada recovery latte mix crafted for immunity, warmth, and post-workout strength.",
      description: "Inspired by time-honored akhada recovery tonics, this blend pairs high-curcumin Lakadong turmeric with piperine-rich Malabar black pepper, dry ginger, cinnamon, and ashwagandha for optimal absorption.",
      origin: "Meghalaya & Kerala",
      heat_level: "mild",
      ingredients: "Lakadong Turmeric, Malabar Black Pepper, Ceylon Cinnamon, Dry Ginger, Green Cardamom, Ashwagandha Root.",
      culinary_uses: "Simmer 1 tsp in warm milk, almond milk, or hot water with honey.",
      storage_info: "Keep tightly sealed.",
      badge: "Immunity",
      image_url: "/images/spice-jar-studio.svg",
      gallery_json: JSON.stringify(["/images/spice-jar-studio.svg"]),
      is_featured: 0,
      is_bestseller: 0,
      is_combo: 0,
      rating_avg: 4.9,
      review_count: 43,
      variants: [
        { label: "120g Glass Jar", sku: "KS-ELX-120", price: 329, mrp: 399, stock: 55, is_default: 1 }
      ]
    }
  ];

  for (const p of products) {
    const catId = catMap[p.cat];
    await connection.execute(
      `INSERT INTO products (
        category_id, name, slug, subtitle, short_description, description, origin, heat_level,
        ingredients, culinary_uses, storage_info, badge, image_url, gallery_json,
        is_featured, is_bestseller, is_combo, rating_avg, review_count,
        meta_title, meta_description, meta_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE name = VALUES(name), subtitle = VALUES(subtitle)`,
      [
        catId,
        p.name,
        p.slug,
        p.subtitle,
        p.short_description,
        p.description,
        p.origin,
        p.heat_level,
        p.ingredients,
        p.culinary_uses,
        p.storage_info,
        p.badge,
        p.image_url,
        p.gallery_json,
        p.is_featured,
        p.is_bestseller,
        p.is_combo,
        p.rating_avg,
        p.review_count,
        `${p.name} | Buy Online at Kusthi Spice`,
        p.short_description,
        `${p.name.toLowerCase()}, ${p.origin.toLowerCase()}, kusthi spice`
      ]
    );

    const [[prodRow]] = await connection.query("SELECT id FROM products WHERE slug = ?", [p.slug]);
    for (let idx = 0; idx < p.variants.length; idx++) {
      const v = p.variants[idx];
      await connection.execute(
        `INSERT INTO product_variants (product_id, label, sku, price_inr, mrp_inr, stock, is_default, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE price_inr = VALUES(price_inr), mrp_inr = VALUES(mrp_inr)`,
        [prodRow.id, v.label, v.sku, v.price, v.mrp, v.stock, v.is_default, idx]
      );
    }
  }

  // Seed sample reviews
  const [[garamRow]] = await connection.query("SELECT id FROM products WHERE slug = 'akhada-royal-garam-masala'");
  if (garamRow) {
    const [[existingRev]] = await connection.query("SELECT COUNT(*) AS cnt FROM product_reviews WHERE product_id = ?", [garamRow.id]);
    if (existingRev.cnt === 0) {
      await connection.execute(
        `INSERT INTO product_reviews (product_id, reviewer_name, reviewer_city, rating, title, comment, is_verified, is_approved) VALUES
        (?, 'Chef Raghavendra Rao', 'Bengaluru', 5, 'Unmatched whole-spice aroma', 'The moment you crack open the jar, you smell roasted cardamom and nutmeg instead of filler coriander. Transformed my dal makhani.', 1, 1),
        (?, 'Ananya Deshmukh', 'Pune', 5, 'Clean label & gorgeous glass jar', 'Zero artificial grit and deeply fragrant. A quarter teaspoon goes a long way.', 1, 1)`,
        [garamRow.id, garamRow.id]
      );
    }
  }

  // Seed hero banners
  const [[bannerCount]] = await connection.query("SELECT COUNT(*) AS cnt FROM banners");
  if (bannerCount.cnt === 0) {
    await connection.execute(
      `INSERT INTO banners (title, subtitle, badge, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_url, sort_order, is_active) VALUES
      ('Pure Strength. Unfiltered Spice.', 'Single-origin Indian harvests, slow-roasted in small batches and cold-ground to lock in volatile oils.', 'New Harvest 2026', 'Shop Bestsellers', '/shop', 'Explore Combos', '/collections/akhada-combos', '/images/hero-spices.svg', 1, 1),
      ('Tandoor Craft on Your Everyday Tawa.', 'Discover our zero-MSG Malai Tikka, Peri Peri & Royal Biryani blends crafted for effortless gourmet cooking.', 'Chef Collection', 'Explore Seasonings', '/collections/global-seasonings', 'Read Recipes', '/blog', '/images/recipe-biryani.svg', 2, 1),
      ('The Kusthi Kitchen Master Box.', 'Upgrade your pantry with four foundational single-origin jars and save 18% on your first bundle.', 'Save 18%', 'Shop Master Box', '/products/kusthi-kitchen-master-box', 'View All Spices', '/shop', '/images/spice-jar-studio.svg', 3, 1)`
    );
  }

  // Seed blog posts
  const blogs = [
    {
      title: "Why Cold-Grinding Spices Changes Everything You Cook",
      slug: "why-cold-grinding-spices-changes-everything",
      category: "Spice Lore",
      excerpt: "High-speed commercial mills scorch delicate essential oils at 90°C+. Here is how slow cold-milling preserves aroma, color, and potency.",
      content: `## The Hidden Heat Inside Commercial Spice Powders

Most supermarket spices lose up to 40% of their aromatic volatile oils before they ever reach a pouch. Why? Industrial hammer mills spin at extreme RPMs, generating frictional heat above 90°C that evaporates delicate terpenes in cumin, cardamom, and black pepper.

### How Kusthi Spice Mills Differently

At Kusthi Spice, every single-origin harvest is cleaned, sun-rested, and milled in temperature-controlled batches kept below 35°C.

1. **Higher Natural Essential Oils:** You use half the quantity for twice the depth in tadkas and gravies.
2. **Vibrant True Pigment:** Lakadong turmeric stays deep amber and Kashmiri chilli glows crimson without synthetic dyes.
3. **Zero Anti-Caking Fillers:** Just pure ground spice, sealed immediately in UV-safe glass jars and barrier pouches.

### 3 Ways to Test Spice Purity at Home

- **The Palm Rub Test:** Crush a pinch between your palms; authentic cold-ground garam masala leaves warm, oily aromatics on your skin for minutes.
- **The Warm Water Float:** Drop a half-teaspoon of turmeric into warm water—pure haldi settles cleanly without staining the water neon yellow.`,
      cover_image: "/images/hero-spices.svg",
      author_name: "Arjun Malhotra, Spice Sommelier",
      read_time_minutes: 4,
      tags: "cold-grinding,purity,turmeric,garam-masala",
      featured_product_slugs: "akhada-royal-garam-masala,lakadong-high-curcumin-turmeric"
    },
    {
      title: "Tawa Malai Tikka Without an Oven in 20 Minutes",
      slug: "tawa-malai-tikka-without-oven",
      category: "Recipes",
      excerpt: "Silky, smoky restaurant-style paneer or chicken malai tikka on a cast-iron skillet using one single-step marinade.",
      content: `## Restaurant Char, Zero Tandoor Needed

Craving melt-in-the-mouth Malai Tikka on a weeknight? You do not need a clay oven or a dozen separate jars. Our **Smoked Malai Tikka Seasoning** already balances green cardamom, mace, roasted garlic, and kasuri methi.

### Ingredients (Serves 3)
- 350g paneer cubes or boneless chicken thighs
- 3 tbsp thick hung curd (or Greek yogurt)
- 2 tbsp fresh cream
- 2 tbsp **Kusthi Smoked Malai Tikka Seasoning**
- 1 tbsp melted ghee or neutral oil
- Onion petals & bell pepper squares

### Step-by-Step Method
1. **Whisk the Marinade:** Combine hung curd, cream, melted ghee, and Kusthi Smoked Malai Tikka Seasoning into a glossy paste.
2. **Coat & Rest:** Fold in the paneer and vegetables; marinate for 20 minutes.
3. **Sear on High Heat:** Heat a heavy cast-iron tawa until smoking lightly. Sear skewers or cubes 3 minutes per side until blistered and golden.
4. **Finish:** Brush with butter, squeeze fresh lime, and serve with mint chutney.`,
      cover_image: "/images/recipe-biryani.svg",
      author_name: "Kusthi Culinary Kitchen",
      read_time_minutes: 5,
      tags: "malai-tikka,tawa-recipe,quick-dinner,seasoning",
      featured_product_slugs: "smoked-malai-tikka-seasoning,tellicherry-bold-black-pepper"
    },
    {
      title: "The Akhada Tradition: Turmeric, Black Pepper & Recovery",
      slug: "akhada-tradition-turmeric-black-pepper-recovery",
      category: "Health & Vitality",
      excerpt: "For centuries, Indian wrestlers paired Lakadong-grade turmeric with crushed Malabar peppercorns. Modern science explains why.",
      content: `## Ancient Kitchen Wisdom Meets Bioavailability

Inside traditional Indian akhadas, recovery after dawn training centered around warm milk infused with fresh haldi, crushed black pepper, cardamom, and almonds.

### Why Piperine Unlocks Curcumin

Curcumin—the active golden compound in Lakadong turmeric—is poorly absorbed on its own. **Piperine** in Tellicherry black pepper slows down rapid breakdown in the liver, increasing curcumin bioavailability dramatically.

### Daily Golden Recovery Ritual
- Warm 1 cup of dairy or oat milk gently (do not boil furiously).
- Whisk in **1 tsp Pehlwan Golden Haldi-Pepper Elixir** or **1/2 tsp Lakadong Turmeric + a fresh crack of Tellicherry Black Pepper**.
- Sweeten lightly with jaggery or raw honey and sip warm before bed.`,
      cover_image: "/images/spice-jar-studio.svg",
      author_name: "Dr. Meera Kulkarni",
      read_time_minutes: 4,
      tags: "wellness,turmeric,black-pepper,akhada",
      featured_product_slugs: "pehlwan-golden-haldi-pepper-elixir,lakadong-high-curcumin-turmeric"
    }
  ];

  for (const b of blogs) {
    await connection.execute(
      `INSERT INTO blog_posts (
        title, slug, category, excerpt, content, cover_image, author_name, read_time_minutes,
        tags, featured_product_slugs, is_published, published_at, meta_title, meta_description, meta_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), ?, ?, ?)
      ON DUPLICATE KEY UPDATE title = VALUES(title), excerpt = VALUES(excerpt)`,
      [
        b.title,
        b.slug,
        b.category,
        b.excerpt,
        b.content,
        b.cover_image,
        b.author_name,
        b.read_time_minutes,
        b.tags,
        b.featured_product_slugs,
        `${b.title} | Kusthi Spice Journal`,
        b.excerpt,
        b.tags
      ]
    );
  }

  // Seed testimonials
  const [[testCount]] = await connection.query("SELECT COUNT(*) AS cnt FROM testimonials");
  if (testCount.cnt === 0) {
    await connection.execute(
      `INSERT INTO testimonials (customer_name, customer_role, quote, rating, product_name, sort_order, is_active) VALUES
      ('Vikramaditya Sen', 'Home Chef, Kolkata', 'The Akhada Garam Masala smells like my grandmother roasting whole spices on a Sunday morning. Nothing on supermarket shelves comes close.', 5, 'Akhada Royal Garam Masala', 1, 1),
      ('Neha Kapoor', 'Nutrition Coach, Mumbai', 'I switched all my clients to Kusthi Lakadong Turmeric. The deep amber color and potency in morning golden milk is unmistakable.', 5, 'Lakadong High-Curcumin Turmeric', 2, 1),
      ('Siddharth Nair', 'Food Stylist, Kochi', 'Tellicherry peppercorns that actually burst with citrusy heat instead of dust. Plus the airtight glass jars keep my spice rack spotless.', 5, 'Tellicherry Bold Black Pepper', 3, 1),
      ('Priyanka Verma', 'Verified Buyer, Delhi', 'Bought the Kusthi Kitchen Master Box as a housewarming gift and immediately ordered a second one for our own kitchen.', 5, 'The Kusthi Kitchen Master Box', 4, 1)`
    );
  }

  // Seed coupons
  await connection.execute(
    `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active)
     VALUES
     ('KUSTHI10', '10% off on orders above ₹299', 'percent', 10.00, 299.00, 300.00, 1),
     ('AKHADA100', 'Flat ₹100 off on orders above ₹799', 'flat', 100.00, 799.00, 100.00, 1)
     ON DUPLICATE KEY UPDATE description = VALUES(description)`
  );

  // Seed SEO pages
  const seoPages = [
    ["/", "Kusthi Spice | Artisanal Single-Origin Indian Spices & Blends", "Shop cold-ground Lakadong turmeric, Akhada royal garam masala, Tellicherry black pepper, and chef-crafted seasonings.", "indian spices, garam masala, lakadong turmeric, kusthi spice"],
    ["/shop", "Shop All Spices, Masalas & Seasonings | Kusthi Spice", "Browse our complete collection of single-origin whole spices, stone-inspired masalas, gourmet sprinklers, and curated combos.", "buy spices online, gourmet seasonings, masala combos"],
    ["/blog", "The Spice Journal & Recipes | Kusthi Spice", "Explore authentic Indian recipes, kitchen hacks, sourcing stories, and spice wellness guides.", "indian recipes, spice blog, turmeric benefits, biryani recipe"],
    ["/about", "Our Heritage & Sourcing Story | Kusthi Spice", "Born from the discipline of traditional Indian akhadas and single-origin farm partnerships.", "about kusthi spice, farm to kitchen spices, pure spices"],
    ["/contact", "Contact Us & Bulk Inquiries | Kusthi Spice", "Reach out for customer care, corporate gifting, or restaurant bulk spice partnerships.", "contact kusthi spice, spice wholesale, corporate spice gifts"]
  ];

  for (const s of seoPages) {
    await connection.execute(
      `INSERT INTO seo_pages (route_path, page_title, meta_description, meta_keywords)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE page_title = VALUES(page_title)`,
      s
    );
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login -> Email: ${adminEmail} | Password: ${adminPass}`);
  await connection.end();
}

main().catch((err) => {
  console.error("DB setup failed:", err);
  process.exit(1);
});
