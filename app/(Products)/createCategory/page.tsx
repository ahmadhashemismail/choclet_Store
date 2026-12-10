import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { isAdminUser } from "@/lib/auth/admin";
import AdminShell from "@/app/components/admin/AdminShell";
import CreateCategoryForm from "@/app/components/admin/CreateCategoryForm";

export const instant = false;

export default async function CreateCategoryPage() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isAdminUser())) notFound();

  return (
    <AdminShell>
      <CreateCategoryForm />
    </AdminShell>
  );
}
