import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { isAdminUser } from "@/lib/auth/admin";
import AdminDashboard from "./dashboard/page";

export const instant = false;

async function AdminPageContent() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isAdminUser())) notFound();
  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminPageContent />
    </Suspense>
  );
}
