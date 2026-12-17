import { CouponFormPage } from "@/components/admin/CouponFormPage";

export default async function AdminEditCouponPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CouponFormPage couponId={Number(id)} />;
}
