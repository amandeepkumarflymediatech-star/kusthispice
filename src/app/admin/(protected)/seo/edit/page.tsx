import { SeoRouteFormPage } from "@/components/admin/SeoRouteFormPage";

export default async function AdminEditSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ route?: string }>;
}) {
  const { route } = await searchParams;
  return <SeoRouteFormPage routePath={route} />;
}
