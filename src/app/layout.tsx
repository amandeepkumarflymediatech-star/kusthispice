import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import {
  renderFooterScriptNodes,
  renderHeadScriptNodes,
} from "@/lib/head-scripts";
import { getSiteSettings } from "@/lib/queries";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const base = await buildPageMetadata();
  return {
    ...base,
    icons: {
      icon: [
        { url: "/icon.png", type: "image/png" },
        { url: "/favicon.ico", sizes: "48x48" },
      ],
      shortcut: "/favicon.ico",
      apple: "/apple-icon.png",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const headNodes = renderHeadScriptNodes(settings.global_head_scripts);
  const footerNodes = renderFooterScriptNodes(settings.global_footer_scripts);

  return (
    <html lang="en">
      <head>{headNodes}</head>
      <body className="antialiased min-h-screen flex flex-col">
        <CartProvider>{children}</CartProvider>
        {footerNodes}
      </body>
    </html>
  );
}
