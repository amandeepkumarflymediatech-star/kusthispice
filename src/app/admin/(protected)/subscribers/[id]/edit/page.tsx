import { SubscriberFormPage } from "@/components/admin/SubscriberFormPage";

export default async function AdminEditSubscriberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SubscriberFormPage subscriberId={Number(id)} />;
}
