import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";

export const metadata: Metadata = {
  title: "Kusthi Spice | Single-Origin Indian Spices & Artisanal Blends",
  description:
    "Shop cold-ground Lakadong turmeric, Akhada royal garam masala, Tellicherry black pepper, and gourmet seasonings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
