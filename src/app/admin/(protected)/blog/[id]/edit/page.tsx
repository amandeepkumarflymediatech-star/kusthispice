import { BlogFormPage } from "@/components/admin/BlogFormPage";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogFormPage postId={Number(id)} />;
}
