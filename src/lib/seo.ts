import type { Metadata } from "next";
import { getSeoPageOverride, getSiteSettings, normalizeSeoRoutePath } from "./queries";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function buildPageMetadata(options: {
  routePath?: string;
  title?: string | null;
  description?: string | null;
  keywords?: string | null;
  image?: string | null;
  type?: "website" | "article";
} = {}): Promise<Metadata> {
  const settings = await getSiteSettings();
  const normalizedRoute = options.routePath
    ? normalizeSeoRoutePath(options.routePath)
    : undefined;
  const override = normalizedRoute ? await getSeoPageOverride(normalizedRoute) : null;

  const title = override?.page_title || options.title || settings.default_meta_title;
  const description =
    override?.meta_description || options.description || settings.default_meta_description;
  const keywords = override?.meta_keywords || options.keywords || settings.default_meta_keywords;
  const ogTitle = override?.og_title || title;
  const ogDescription = override?.og_description || description;
  const image = override?.og_image || options.image || settings.default_og_image;
  const siteUrl = getSiteUrl();
  const absoluteImage = image.startsWith("http") ? image : `${siteUrl}${image}`;
  const canonicalUrl = normalizedRoute ? `${siteUrl}${normalizedRoute}` : siteUrl;

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()).filter(Boolean) : undefined,
    robots: {
      index: true,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonicalUrl,
      siteName: settings.site_name,
      type: options.type || "website",
      images: [
        {
          url: absoluteImage,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [absoluteImage],
    },
  };
}
