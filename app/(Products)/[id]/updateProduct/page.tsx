import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { isAdminUser } from "@/lib/auth/admin";
import AdminShell from "@/app/components/admin/AdminShell";
import UpdateProductForm from "@/app/components/admin/UpdateProductForm";

export const instant = false;

export default async function UpdateProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isAdminUser())) notFound();

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  return (
    <AdminShell>
      <UpdateProductForm productId={productId} />
    </AdminShell>
  );
}
