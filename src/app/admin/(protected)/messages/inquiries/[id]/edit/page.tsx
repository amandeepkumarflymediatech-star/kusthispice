import { InquiryFormPage } from "@/components/admin/InquiryFormPage";

export default async function AdminEditInquiryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InquiryFormPage inquiryId={Number(id)} />;
}
