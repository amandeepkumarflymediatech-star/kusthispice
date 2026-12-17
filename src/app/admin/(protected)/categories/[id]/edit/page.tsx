import { CategoryFormPage } from "@/components/admin/CategoryFormPage";

export default async function AdminEditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CategoryFormPage categoryId={Number(id)} />;
}
