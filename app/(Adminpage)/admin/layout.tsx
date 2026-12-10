import type { ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { isAdminUser } from "@/lib/auth/admin";
import AdminShell from "@/app/components/admin/AdminShell";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await auth.protect({ unauthenticatedUrl: "/auth" });

  if (!(await isAdminUser())) notFound();

  return <AdminShell>{children}</AdminShell>;
}
