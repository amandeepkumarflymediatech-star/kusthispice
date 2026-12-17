import React from "react";
import { getCustomerSession } from "@/lib/customer-auth";
import { getActiveCategories, getProducts, getSiteSettings } from "@/lib/queries";
import { CartDrawer } from "./CartDrawer";
import { GsapGlobalAnimator } from "./GsapGlobalAnimator";
import { StoreFooter } from "./StoreFooter";
import { StoreHeader } from "./StoreHeader";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const [settings, categories, featuredProducts, customer] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getProducts({ limit: 4 }),
    getCustomerSession(),
  ]);

  const threshold = Number(settings.free_shipping_threshold || 499);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <StoreHeader
        settings={settings}
        categories={categories}
        featuredProducts={featuredProducts}
        initialCustomer={
          customer
            ? {
                name: customer.name,
                email: customer.email,
                avatarUrl: customer.avatarUrl || null,
              }
            : null
        }
      />
      <main id="store-main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <GsapGlobalAnimator />
      <StoreFooter settings={settings} categories={categories} />
      <CartDrawer freeShippingThreshold={threshold} />
    </div>
  );
}
