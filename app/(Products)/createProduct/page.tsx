import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { isAdminUser } from "@/lib/auth/admin";
import AdminShell from "@/app/components/admin/AdminShell";
import CreateProductForm from "@/app/components/admin/CreateProductForm";

export const instant = false;

export default async function CreateProductPage() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isAdminUser())) notFound();

  return (
    <AdminShell>
      <CreateProductForm />
    </AdminShell>
  );
}
