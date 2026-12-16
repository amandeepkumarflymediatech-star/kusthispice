import type { Metadata } from "next";
import { getSeoPageOverride, getSiteSettings } from "./queries";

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
}): Promise<Metadata> {
  const settings = await getSiteSettings();
  const override = options.routePath ? await getSeoPageOverride(options.routePath) : null;

  const title = override?.page_title || options.title || settings.default_meta_title;
  const description =
    override?.meta_description || options.description || settings.default_meta_description;
  const keywords = override?.meta_keywords || options.keywords || settings.default_meta_keywords;
  const image = override?.og_image || options.image || settings.default_og_image;
  const siteUrl = getSiteUrl();
  const absoluteImage = image.startsWith("http") ? image : `${siteUrl}${image}`;
  const canonicalUrl = options.routePath ? `${siteUrl}${options.routePath}` : siteUrl;

  return {
    title,
    description,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()) : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: settings.site_name,
      type: options.type || "website",
      images: [
        {
          url: absoluteImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImage],
    },
  };
}
