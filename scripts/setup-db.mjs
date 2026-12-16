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
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)`,
    ["Kusthi Admin", adminEmail, hash]
  );

  // Update site settings for Kusthi Spice
  const settings = [
    ["site_name", "Kusthi Spice", "general"],
    ["tagline", "Treat Your Body Like a Temple · Pure, Handpicked Indian Spices", "general"],
    ["announcement_text", "Free pan-India shipping above ₹499 · Use code KUSTHI10 for 10% off your first order", "general"],
    ["announcement_href", "/collections/products", "general"],
    ["free_shipping_threshold", "499", "shipping"],
    ["shipping_fee_inr", "49", "shipping"],
    ["contact_email", "care@kusthispice.com", "contact"],
    ["contact_phone", "+91 82204 80164", "contact"],
    ["contact_address", "Plot A 29 Phase - I MEPZ - SEZ, Tambaram, Chennai - 600 045, India", "contact"],
    ["instagram_url", "https://instagram.com/kusthispice", "social"],
    ["youtube_url", "https://youtube.com/@kusthispice", "social"],
    ["default_meta_title", "Kusthi Spice | Pure Ground Spices, Crushed Chillies & Traditional Indian Blends", "seo"],
    ["default_meta_description", "Handpicked, sun-dried, ISO 22000 & HACCP certified pure Indian spices—Turmeric, Cumin, Coriander, Chilli, Black Pepper, Garam Masala, Chettinad, Madras Curry & Sambar Powder.", "seo"],
    ["default_meta_keywords", "kusthi spice, turmeric powder, cumin powder, chettinad curry powder, madras curry powder, sambar powder, garam masala, ceylon cinnamon", "seo"],
    ["default_og_image", "/images/products/turmeric-powder.jpg", "seo"],
  ];

  for (const [key, val, grp] of settings) {
    await connection.execute(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, val, grp]
    );
  }

  // Clear old seed catalog data cleanly
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");
  await connection.query("TRUNCATE TABLE product_reviews");
  await connection.query("TRUNCATE TABLE product_variants");
  await connection.query("TRUNCATE TABLE products");
  await connection.query("TRUNCATE TABLE categories");
  await connection.query("TRUNCATE TABLE banners");
  await connection.query("TRUNCATE TABLE blog_posts");
  await connection.query("TRUNCATE TABLE testimonials");
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
  console.log("Cleared previous seed data.");

  // 3 Core Categories
  const categories = [
    [
      "Pure Ground Spices",
      "pure-ground-spices",
      "Handpicked, sun-dried single-origin spices ground carefully to lock in natural essential oils, vibrant colour, and bold flavour.",
      "/images/products/turmeric-powder.jpg",
      1,
      "Pure Ground Spices | Kusthi Spice",
      "Shop 100% pure Turmeric, Cumin, Coriander, Ginger, Black Pepper, Fennel, Chilli, and Ceylon Cinnamon powders with zero fillers.",
    ],
    [
      "Crushed & Coarse Ground Spices",
      "crushed-coarse-ground-spices",
      "Texture-rich crushed chillies and coarsely cracked peppercorns for bold heat, aromatic bursts, and finishing touches.",
      "/images/products/crushed-chilli-flakes.jpg",
      2,
      "Crushed & Coarse Ground Spices | Kusthi Spice",
      "Buy Crushed Chilli Flakes and Coarse Ground Black Pepper crafted from whole sun-dried harvests.",
    ],
    [
      "Traditional Indian Spice Blends",
      "traditional-indian-spice-blends",
      "Time-honored regional Indian masalas—Garam Masala, Chettinad Curry, Madras Curry, and Sambar Powder roasted and blended in small batches.",
      "/images/products/chettinad-curry-powder.jpg",
      3,
      "Traditional Indian Spice Blends | Kusthi Spice",
      "Authentic Garam Masala, Chettinad Curry Powder, Madras Curry Powder, and Sambar Powder with zero preservatives.",
    ],
  ];

  for (const c of categories) {
    await connection.execute(
      `INSERT INTO categories (name, slug, description, image_url, sort_order, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      c
    );
  }

  const [catRows] = await connection.query("SELECT id, slug FROM categories");
  const catMap = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));

  // 15 Authentic Kusthi Spice Products
  const products = [
    // Pure Ground Spices (1 - 9)
    {
      cat: "pure-ground-spices",
      name: "Turmeric Powder",
      slug: "turmeric-powder",
      subtitle: "100% Pure Sun-Dried Golden Haldi · No Artificial Colours",
      short_description: "Handpicked, sun-dried turmeric ground to preserve its natural essential oils, rich aroma, and vibrant golden hue.",
      description: "At Kusthi Spice, we bring you the purest and most natural spices inspired by ancient Indian traditions and the strength of the Kushti way of life. Our Turmeric Powder is ISO 22000 : 2013 & HACCP certified, 100% pure turmeric with zero fillers, zero preservatives, and zero artificial colours.",
      origin: "Erode & Salem, Tamil Nadu",
      heat_level: "none",
      ingredients: "100% Turmeric Powder.",
      culinary_uses: "Ideal for daily curries, dals, sambar, golden milk, vegetable stir-fries, and marinades.",
      storage_info: "Store in a cool, dry place away from direct sunlight. Keep jar tightly sealed.",
      badge: "100% Pure",
      image_url: "/images/products/turmeric-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-TUR-100", price: 149, mrp: 175, stock: 120, is_default: 1 },
        { label: "200g Jar", sku: "KS-TUR-200", price: 279, mrp: 330, stock: 75, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Cumin Powder",
      slug: "cumin-powder",
      subtitle: "100% Pure Aromatic Ground Jeera",
      short_description: "Earthy, warm, and deeply aromatic ground cumin seeds milled cold to retain delicate volatile oils.",
      description: "Hand-selected bold cumin seeds cleaned, sun-dried, and finely ground in small batches. Essential for Indian tadkas, raitas, chaats, curries, and roasted vegetables.",
      origin: "Unjha & Rajasthan, India",
      heat_level: "none",
      ingredients: "100% Cumin Seeds Powder.",
      culinary_uses: "Use in curries, jeera rice, buttermilk, chutneys, and spice rubs.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Pure Origin",
      image_url: "/images/products/cumin-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CUM-100", price: 169, mrp: 199, stock: 100, is_default: 1 },
        { label: "200g Jar", sku: "KS-CUM-200", price: 319, mrp: 375, stock: 60, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Coriander Powder",
      slug: "coriander-powder",
      subtitle: "100% Pure Ground Dhaniya · Citrusy & Fresh",
      short_description: "Fragrant, mild-sweet ground coriander seeds that build body and authentic warmth in gravies and rasams.",
      description: "Made strictly from whole mature coriander seeds—never stems or husks—for clean citrusy-nutty depth in South and North Indian cooking.",
      origin: "Kota & Guntur, India",
      heat_level: "none",
      ingredients: "100% Coriander Seed Powder.",
      culinary_uses: "Base spice for gravies, sabzis, sambar, marinades, and dry vegetable dishes.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Kitchen Staple",
      image_url: "/images/products/coriander-powder.jpg",
      is_featured: 0,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-COR-100", price: 139, mrp: 165, stock: 115, is_default: 1 },
        { label: "200g Jar", sku: "KS-COR-200", price: 259, mrp: 310, stock: 70, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Ginger Powder",
      slug: "ginger-powder",
      subtitle: "100% Pure Dry Ginger (Sonth / Sukku)",
      short_description: "Warm, zesty dried ginger root finely milled for masala chai, bakery treats, rasam, and herbal infusions.",
      description: "Crafted from sun-cured mature ginger rhizomes peeled and milled cold without anti-caking agents or fillers.",
      origin: "Kerala & Meghalaya, India",
      heat_level: "mild",
      ingredients: "100% Dried Ginger Root Powder.",
      culinary_uses: "Perfect for sukku coffee, masala chai, curries, pickles, and winter wellness tonics.",
      storage_info: "Store tightly sealed in a cool, dry cupboard.",
      badge: "Aromatic",
      image_url: "/images/products/ginger-powder.jpg",
      is_featured: 0,
      is_bestseller: 0,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-GNG-100", price: 179, mrp: 215, stock: 85, is_default: 1 },
        { label: "200g Jar", sku: "KS-GNG-200", price: 339, mrp: 399, stock: 45, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Black Pepper Powder",
      slug: "black-pepper-powder",
      subtitle: "100% Pure Finely Ground Malabar Pepper",
      short_description: "Bold, pungent, and freshly milled Malabar peppercorns packed with natural piperine warmth.",
      description: "Sun-dried Tellicherry-grade peppercorns milled finely for soups, eggs, South Indian pepper chicken, pongal, and everyday seasoning.",
      origin: "Malabar Coast, Kerala",
      heat_level: "hot",
      ingredients: "100% Black Pepper Powder.",
      culinary_uses: "Season soups, stir-fries, eggs, rasam, and grilled meats.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Bestseller",
      image_url: "/images/products/black-pepper-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-BPP-100", price: 249, mrp: 295, stock: 90, is_default: 1 },
        { label: "200g Jar", sku: "KS-BPP-200", price: 469, mrp: 550, stock: 50, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Fennel Powder",
      slug: "fennel-powder",
      subtitle: "100% Pure Sweet Aromatic Saunf Powder",
      short_description: "Cool, subtly sweet ground fennel seeds prized for Kashmiri gravies, curries, fish fries, and masala blends.",
      description: "Vibrant green Lucknowi-grade fennel seeds cleaned and milled to lock in sweet licorice-anise aromatics.",
      origin: "Gujarat & Uttar Pradesh, India",
      heat_level: "none",
      ingredients: "100% Fennel Seed Powder.",
      culinary_uses: "Essential for Rogan Josh, Chettinad gravies, pickles, and digestive teas.",
      storage_info: "Store in a cool, dry place away from moisture.",
      badge: "Sweet & Fresh",
      image_url: "/images/products/fennel-powder.jpg",
      is_featured: 0,
      is_bestseller: 0,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-FNL-100", price: 159, mrp: 190, stock: 80, is_default: 1 },
        { label: "200g Jar", sku: "KS-FNL-200", price: 299, mrp: 355, stock: 45, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Chilli Powder – Mild",
      slug: "chilli-powder-mild",
      subtitle: "Rich Natural Crimson Colour · Gentle Fruity Warmth",
      short_description: "Stemless sun-dried mild red chillies ground pure for vivid curry colour without harsh burn.",
      description: "Carefully de-stemmed and milled from mild heirloom red chillies with zero artificial red dye or oil extracts.",
      origin: "Kashmir & Byadgi, India",
      heat_level: "mild",
      ingredients: "100% Mild Red Chilli Powder.",
      culinary_uses: "Ideal for family curries, butter paneer, tandoori marinades, and bright tempering.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Family Fav",
      image_url: "/images/products/chilli-powder-mild.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CHM-100", price: 169, mrp: 199, stock: 105, is_default: 1 },
        { label: "200g Jar", sku: "KS-CHM-200", price: 319, mrp: 375, stock: 60, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Chilli Powder – Ultra Hot",
      slug: "chilli-powder-ultra-hot",
      subtitle: "100% Pure Fiery Guntur Red Chilli Powder",
      short_description: "Intense, sharp, fiery heat milled from sun-ripened Guntur chillies for spice lovers.",
      description: "Crafted for kitchens that demand authentic fiery kick. Handpicked, sun-dried, and milled with zero fillers or artificial colours.",
      origin: "Guntur, Andhra Pradesh",
      heat_level: "extra_hot",
      ingredients: "100% Hot Red Chilli Powder.",
      culinary_uses: "Use sparingly in fiery Andhra curries, Chettinad fries, pickles, and spicy chutneys.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Extra Hot",
      image_url: "/images/products/chilli-powder-ultra-hot.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CHU-100", price: 169, mrp: 199, stock: 95, is_default: 1 },
        { label: "200g Jar", sku: "KS-CHU-200", price: 319, mrp: 375, stock: 55, is_default: 0 },
      ],
    },
    {
      cat: "pure-ground-spices",
      name: "Ceylon Cinnamon Powder",
      slug: "ceylon-cinnamon-powder",
      subtitle: "True Alba-Grade Ceylon Cinnamon · Ultra-Low Coumarin",
      short_description: "Delicate, floral, sweet True Ceylon Cinnamon finely ground from thin golden inner bark quills.",
      description: "Unlike harsh cassia bark, authentic Ceylon Cinnamon offers gentle citrus-floral sweetness ideal for daily oats, smoothies, biryanis, and baking.",
      origin: "Sri Lanka (Ceylon)",
      heat_level: "none",
      ingredients: "100% True Ceylon Cinnamon Bark Powder.",
      culinary_uses: "Sprinkle on coffee, oats, desserts, or stir into biryanis and kormas.",
      storage_info: "Store tightly sealed away from heat and sunlight.",
      badge: "True Ceylon",
      image_url: "/images/products/ceylon-cinnamon-powder.jpg",
      is_featured: 1,
      is_bestseller: 0,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CIN-100", price: 299, mrp: 349, stock: 70, is_default: 1 },
        { label: "200g Jar", sku: "KS-CIN-200", price: 549, mrp: 649, stock: 35, is_default: 0 },
      ],
    },

    // Crushed & Coarse Ground Spices (10 - 11)
    {
      cat: "crushed-coarse-ground-spices",
      name: "Crushed Chilli (Chilli Flakes)",
      slug: "crushed-chilli-flakes",
      subtitle: "Sun-Dried Coarse Red Chilli Flakes with Seeds",
      short_description: "Vibrant crushed red chilli flakes adding instant fiery crunch to pizzas, pastas, stir-fries, and tadkas.",
      description: "Coarsely crushed whole sun-dried red chillies with natural seeds for balanced heat, visual pop, and crisp texture.",
      origin: "Guntur & Byadgi, India",
      heat_level: "hot",
      ingredients: "100% Crushed Dried Red Chillies.",
      culinary_uses: "Sprinkle over pizzas, pastas, avocado toast, eggs, noodles, and garlic oils.",
      storage_info: "Store in a cool, dry place.",
      badge: "Tabletop Fav",
      image_url: "/images/products/crushed-chilli-flakes.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CCF-100", price: 159, mrp: 189, stock: 100, is_default: 1 },
        { label: "200g Jar", sku: "KS-CCF-200", price: 299, mrp: 349, stock: 55, is_default: 0 },
      ],
    },
    {
      cat: "crushed-coarse-ground-spices",
      name: "Coarse Ground Black Pepper",
      slug: "coarse-ground-black-pepper",
      subtitle: "Cracked Malabar Peppercorns · Steakhouse Grind",
      short_description: "Coarsely cracked bold black peppercorns delivering bright aromatic bursts in every bite.",
      description: "Cracked just enough to release bold woody aroma while keeping satisfying texture for steaks, pasta cacio e pepe, pongal, and salads.",
      origin: "Malabar Coast, Kerala",
      heat_level: "hot",
      ingredients: "100% Coarse Cracked Black Peppercorns.",
      culinary_uses: "Ideal for grilled steaks, roasted vegetables, ven pongal, salads, and marinades.",
      storage_info: "Keep jar sealed tight to lock in pepper oil aroma.",
      badge: "Chef Grind",
      image_url: "/images/products/coarse-ground-black-pepper.jpg",
      is_featured: 1,
      is_bestseller: 0,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CBP-100", price: 259, mrp: 309, stock: 85, is_default: 1 },
        { label: "200g Jar", sku: "KS-CBP-200", price: 489, mrp: 575, stock: 45, is_default: 0 },
      ],
    },

    // Traditional Indian Spice Blends (12 - 15)
    {
      cat: "traditional-indian-spice-blends",
      name: "Garam Masala",
      slug: "garam-masala",
      subtitle: "Slow-Roasted Aromatic Heritage Spice Blend",
      short_description: "Warm, balanced blend of roasted whole cardamom, cinnamon, cloves, pepper, nutmeg, and cumin.",
      description: "Crafted in small batches without cheap fillers. Each whole spice is dry-roasted separately and ground together for rich, restaurant-grade gravies and dals.",
      origin: "Crafted in Chennai, India",
      heat_level: "medium",
      ingredients: "Coriander, Cumin, Black Pepper, Green Cardamom, Cinnamon, Cloves, Bay Leaf, Star Anise, Nutmeg, Mace.",
      culinary_uses: "Add 1/2 to 1 tsp toward the end of cooking dals, curries, biryanis, and roasted veggies.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Bestseller",
      image_url: "/images/products/garam-masala.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-GRM-100", price: 199, mrp: 239, stock: 110, is_default: 1 },
        { label: "200g Jar", sku: "KS-GRM-200", price: 379, mrp: 449, stock: 65, is_default: 0 },
      ],
    },
    {
      cat: "traditional-indian-spice-blends",
      name: "Chettinad Curry Powder",
      slug: "chettinad-curry-powder",
      subtitle: "Authentic Karaikudi Roasted Spice Blend",
      short_description: "Bold, peppery, star-anise & fennel-forward Chettinad blend handcrafted for fiery South Indian roasts and gravies.",
      description: "Inspired by traditional Karaikudi kitchens, our Chettinad Curry Powder blends coriander, turmeric, mustard, red chilli, star anise, fennel seed, cardamom, cumin, and black peppercorn with zero preservatives or artificial colours.",
      origin: "Tamil Nadu Heritage Recipe",
      heat_level: "hot",
      ingredients: "Coriander, Turmeric, Mustard, Red Chilli, Star Anise, Fennel Seed, Cardamom, Cumin & Black Peppercorn.",
      culinary_uses: "Use 2 tbsp for Chicken Chettinad, Mutton Pepper Fry, Mushroom Chettinad, or spicy potato roast.",
      storage_info: "Store in a cool, dry place away from direct sunlight.",
      badge: "Signature Blend",
      image_url: "/images/products/chettinad-curry-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-CHT-100", price: 189, mrp: 229, stock: 110, is_default: 1 },
        { label: "200g Jar", sku: "KS-CHT-200", price: 359, mrp: 429, stock: 60, is_default: 0 },
      ],
    },
    {
      cat: "traditional-indian-spice-blends",
      name: "Madras Curry Powder",
      slug: "madras-curry-powder",
      subtitle: "Classic Aromatic South Indian Curry Blend",
      short_description: "Golden, balanced Madras-style curry powder bursting with roasted coriander, turmeric, fenugreek, and curry leaf notes.",
      description: "Medium-spiced and deeply fragrant, Kusthi Madras Curry Powder brings authentic Chennai-style curry depth to lentil stews, vegetable kormas, meats, and coconut gravies.",
      origin: "Chennai, Tamil Nadu",
      heat_level: "medium",
      ingredients: "Coriander, Turmeric, Red Chilli, Cumin, Mustard, Fenugreek, Black Pepper, Curry Leaves, Fennel.",
      culinary_uses: "Simmer with onions, tomatoes, and coconut milk or yogurt for quick, aromatic curries.",
      storage_info: "Store in a cool, dry place.",
      badge: "Export Grade",
      image_url: "/images/products/madras-curry-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-MDR-100", price: 179, mrp: 215, stock: 95, is_default: 1 },
        { label: "200g Jar", sku: "KS-MDR-200", price: 339, mrp: 399, stock: 55, is_default: 0 },
      ],
    },
    {
      cat: "traditional-indian-spice-blends",
      name: "Sambar Powder",
      slug: "sambar-powder",
      subtitle: "Traditional Temple-Style Roasted Lentil & Spice Blend",
      short_description: "Aromatic roasted coriander, toor dal, fenugreek, and asafoetida blend for rich, comforting South Indian sambar.",
      description: "Slow-roasted lentils and whole spices milled fresh to thicken and perfume everyday tiffin sambar, arachuvitta sambar, and vegetable kootu.",
      origin: "Tamil Nadu, India",
      heat_level: "medium",
      ingredients: "Coriander Seeds, Red Chilli, Toor Dal, Chana Dal, Turmeric, Fenugreek, Cumin, Black Pepper, Curry Leaves, Asafoetida.",
      culinary_uses: "Whisk 2 tbsp into cooked toor dal and tamarind broth with drumsticks, shallots, and tomatoes.",
      storage_info: "Store tightly sealed in a cool, dry pantry.",
      badge: "Home Classic",
      image_url: "/images/products/sambar-powder.jpg",
      is_featured: 1,
      is_bestseller: 1,
      is_combo: 0,
      variants: [
        { label: "100g Jar", sku: "KS-SMB-100", price: 169, mrp: 199, stock: 120, is_default: 1 },
        { label: "200g Jar", sku: "KS-SMB-200", price: 319, mrp: 375, stock: 65, is_default: 0 },
      ],
    },
  ];

  for (const p of products) {
    const catId = catMap[p.cat];
    await connection.execute(
      `INSERT INTO products (
        category_id, name, slug, subtitle, short_description, description, origin, heat_level,
        ingredients, culinary_uses, storage_info, badge, image_url, gallery_json,
        is_featured, is_bestseller, is_combo, rating_avg, review_count,
        meta_title, meta_description, meta_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        JSON.stringify([p.image_url]),
        p.is_featured,
        p.is_bestseller,
        p.is_combo,
        4.9,
        18,
        `${p.name} | Buy Pure Spices Online at Kusthi Spice`,
        p.short_description,
        `${p.name.toLowerCase()}, ${p.origin.toLowerCase()}, kusthi spice`,
      ]
    );

    const [[prodRow]] = await connection.query("SELECT id FROM products WHERE slug = ?", [p.slug]);
    for (let idx = 0; idx < p.variants.length; idx++) {
      const v = p.variants[idx];
      await connection.execute(
        `INSERT INTO product_variants (product_id, label, sku, price_inr, mrp_inr, stock, is_default, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [prodRow.id, v.label, v.sku, v.price, v.mrp, v.stock, v.is_default, idx]
      );
    }
  }

  // Hero Banners showcasing actual Kusthi Spice range
  await connection.execute(
    `INSERT INTO banners (title, subtitle, badge, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_url, sort_order, is_active) VALUES
    ('Treat Your Body Like a Temple.', '100% pure, sun-dried single-origin spices and traditional Indian blends—ISO 22000 & HACCP certified with zero fillers or artificial colours.', 'Pure Harvest', 'Shop All 15 Spices', '/collections/products', 'Traditional Blends', '/collections/traditional-indian-spice-blends', '/images/products/turmeric-powder.jpg', 1, 1),
    ('Authentic South & North Indian Masalas.', 'Discover Chettinad Curry Powder, Madras Curry Powder, Sambar Powder, and Garam Masala roasted in small batches.', 'Heritage Blends', 'Explore Blends', '/collections/traditional-indian-spice-blends', 'Read Spice Journal', '/blog', '/images/products/chettinad-curry-powder.jpg', 2, 1),
    ('From Gentle Warmth to Fiery Guntur Heat.', 'Choose Chilli Powder – Mild, Chilli Powder – Ultra Hot, or Crushed Chilli Flakes milled pure without artificial dyes.', 'Pure Heat', 'Shop Ground Spices', '/collections/pure-ground-spices', 'Crushed & Coarse', '/collections/crushed-coarse-ground-spices', '/images/products/chilli-powder-ultra-hot.jpg', 3, 1)`
  );

  // Authentic Blog Posts linked to actual product slugs
  const blogs = [
    {
      title: "How to Make Authentic Chettinad Curry at Home",
      slug: "authentic-chettinad-curry-at-home",
      category: "Recipes",
      excerpt: "Master bold Karaikudi-style peppery curry using Kusthi Chettinad Curry Powder, shallots, curry leaves, and cold-pressed sesame oil.",
      content: `## Bold Aroma Without Roasting 12 Whole Spices From Scratch

Traditional Chettinad cuisine balances star anise, fennel seeds, black pepper, coriander, and red chillies. With **Kusthi Chettinad Curry Powder**, every spice is already slow-roasted and stone-milled in the exact Karaikudi proportion.

### Key Ingredients
- 500g vegetables, mushrooms, paneer, or chicken
- 2 tbsp **Kusthi Chettinad Curry Powder**
- 1/2 tsp **Kusthi Turmeric Powder**
- 15 shallots (finely sliced), 2 tomatoes, fresh curry leaves, and gingelly oil

### Method
1. Temper mustard seeds, curry leaves, and shallots in warm gingelly oil until golden.
2. Add ginger-garlic paste, tomatoes, **Turmeric Powder**, and **Chettinad Curry Powder**.
3. Cook until oil separates, fold in your protein or vegetables, and finish with a crack of **Coarse Ground Black Pepper**.`,
      cover_image: "/images/products/chettinad-curry-powder.jpg",
      author_name: "Kusthi Culinary Kitchen, Chennai",
      read_time_minutes: 4,
      tags: "chettinad,curry,south-indian,recipes",
      featured_product_slugs: "chettinad-curry-powder,turmeric-powder",
    },
    {
      title: "Mild Chilli vs Ultra Hot Chilli vs Crushed Chilli Flakes",
      slug: "mild-vs-ultra-hot-vs-crushed-chilli",
      category: "Spice Lore",
      excerpt: "Choosing the right Kusthi chilli jar for vibrant crimson gravies, fiery Andhra stir-fries, or crisp tabletop heat.",
      content: `## Not All Red Chillies Burn the Same

Many commercial chilli powders mix low-grade chillies with artificial red dye. At Kusthi Spice, every chilli variant delivers pure natural colour and flavour:

- **Chilli Powder – Mild:** Deep crimson hue with gentle, fruity warmth for everyday family curries and butter masala.
- **Chilli Powder – Ultra Hot:** Milled from fiery Guntur chillies for bold, lingering heat in roasts and pickles.
- **Crushed Chilli (Chilli Flakes):** Coarse flakes and seeds for finishing pizzas, eggs, garlic noodles, and sizzling tadkas.`,
      cover_image: "/images/products/chilli-powder-ultra-hot.jpg",
      author_name: "Kusthi Spice Sommelier",
      read_time_minutes: 3,
      tags: "chilli-powder,guntur,mild-chilli,chilli-flakes",
      featured_product_slugs: "chilli-powder-mild,chilli-powder-ultra-hot,crushed-chilli-flakes",
    },
    {
      title: "Why True Ceylon Cinnamon & Pure Turmeric Belong in Your Daily Ritual",
      slug: "ceylon-cinnamon-and-turmeric-daily-ritual",
      category: "Health & Vitality",
      excerpt: "Treat your body like a temple: why switching from cassia bark to Ceylon Cinnamon and filler-free Turmeric transforms daily nutrition.",
      content: `## Treat Your Body Like a Temple

Pure spices are whole-food nourishment when milled without starch fillers, chalk, or artificial dyes.

1. **Ceylon Cinnamon Powder:** True Sri Lankan cinnamon has delicate floral sweetness and ultra-low coumarin levels compared to common cassia.
2. **Turmeric Powder + Black Pepper:** Pairing pure golden turmeric with a pinch of **Black Pepper Powder** naturally enhances curcumin absorption.`,
      cover_image: "/images/products/ceylon-cinnamon-powder.jpg",
      author_name: "Kusthi Wellness Desk",
      read_time_minutes: 4,
      tags: "turmeric,ceylon-cinnamon,black-pepper,purity",
      featured_product_slugs: "turmeric-powder,ceylon-cinnamon-powder,black-pepper-powder",
    },
  ];

  for (const b of blogs) {
    await connection.execute(
      `INSERT INTO blog_posts (
        title, slug, category, excerpt, content, cover_image, author_name, read_time_minutes,
        tags, featured_product_slugs, is_published, published_at, meta_title, meta_description, meta_keywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NOW(), ?, ?, ?)`,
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
        b.tags,
      ]
    );
  }

  // Authentic Testimonials
  await connection.execute(
    `INSERT INTO testimonials (customer_name, customer_role, quote, rating, product_name, sort_order, is_active) VALUES
    ('Karthik Subramanian', 'Home Chef, Chennai', 'The Chettinad Curry Powder and Sambar Powder taste freshly roasted from a traditional home kitchen. Zero artificial colour and incredible aroma.', 5, 'Chettinad Curry Powder', 1, 1),
    ('Priya Natarajan', 'Verified Buyer, Bengaluru', 'Switched our whole pantry to Kusthi Turmeric Powder and Coriander Powder. The airtight 100g jars stay fresh for months.', 5, 'Turmeric Powder', 2, 1),
    ('Daniel Thomas', 'Melbourne, Australia', 'Having export-grade Ceylon Cinnamon and Coarse Ground Black Pepper with full ISO 22000 certification gives complete peace of mind.', 5, 'Ceylon Cinnamon Powder', 3, 1),
    ('Meenakshi Iyer', 'Verified Buyer, Mumbai', 'Both Mild and Ultra Hot Chilli Powders are phenomenal—vivid natural red curry colour with zero chemical aftertaste.', 5, 'Chilli Powder – Mild', 4, 1)`
  );

  // Coupons
  await connection.execute(
    `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_inr, max_discount_inr, is_active)
     VALUES
     ('KUSTHI10', '10% off on orders above ₹299', 'percent', 10.00, 299.00, 300.00, 1),
     ('TEMPLE100', 'Flat ₹100 off on orders above ₹799', 'flat', 100.00, 799.00, 100.00, 1)
     ON DUPLICATE KEY UPDATE description = VALUES(description)`
  );

  console.log("Seeded 3 categories and 15 Kusthi Spice products cleanly.");
  await connection.end();
}

main().catch((err) => {
  console.error("DB setup failed:", err);
  process.exit(1);
});
