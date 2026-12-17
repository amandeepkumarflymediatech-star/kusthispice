import { BannerFormPage } from "@/components/admin/BannerFormPage";

export default async function AdminNewBannerPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return <BannerFormPage initialBulk={mode === "bulk"} />;
}
