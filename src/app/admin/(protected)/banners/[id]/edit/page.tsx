import { BannerFormPage } from "@/components/admin/BannerFormPage";

export default async function AdminEditBannerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BannerFormPage bannerId={Number(id)} />;
}
