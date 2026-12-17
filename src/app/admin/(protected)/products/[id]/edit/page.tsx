import { ProductFormPage } from "@/components/admin/ProductFormPage";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductFormPage productId={Number(id)} />;
}
