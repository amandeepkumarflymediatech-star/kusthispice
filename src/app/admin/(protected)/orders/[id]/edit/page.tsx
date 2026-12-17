import { OrderFormPage } from "@/components/admin/OrderFormPage";

export default async function AdminEditOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderFormPage orderId={Number(id)} />;
}
