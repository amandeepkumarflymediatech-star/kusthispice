import React from "react";
import { getCustomerSession } from "@/lib/customer-auth";
import { getActiveCategories, getSiteSettings } from "@/lib/queries";
import { CartDrawer } from "./CartDrawer";
import { StoreFooter } from "./StoreFooter";
import { StoreHeader } from "./StoreHeader";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const [settings, categories, customer] = await Promise.all([
    getSiteSettings(),
    getActiveCategories(),
    getCustomerSession(),
  ]);

  const threshold = Number(settings.free_shipping_threshold || 499);

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFAF5] text-[#17382A]">
      <StoreHeader
        settings={settings}
        categories={categories}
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
      <main className="flex-1">{children}</main>
      <StoreFooter settings={settings} categories={categories} />
      <CartDrawer freeShippingThreshold={threshold} />
    </div>
  );
}
