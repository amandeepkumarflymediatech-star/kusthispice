import { BannerFormPage } from "@/components/admin/BannerFormPage";

export default async function AdminNewBannerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; placement?: string }>;
}) {
  const { mode, placement } = await searchParams;
  return (
    <BannerFormPage
      initialBulk={mode === "bulk"}
      initialPlacement={placement === "promo" ? "promo" : "hero"}
    />
  );
}
