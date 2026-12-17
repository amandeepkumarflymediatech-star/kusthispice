import { TestimonialFormPage } from "@/components/admin/TestimonialFormPage";

export default async function AdminEditTestimonialPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TestimonialFormPage testimonialId={Number(id)} />;
}
