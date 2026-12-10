import { auth } from "@clerk/nextjs/server";
import { isAdminUser, isDeliveryOrAdmin } from "@/lib/auth/admin";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DeliveryCheckoutPage from "./checkoutDlivary";
import { AdminSkeleton } from "@/app/components/admin/AdminState";
import OperatorHeader from "@/app/components/admin/OperatorHeader";

export default function DeliveryAuthPage() {
  return (
    <Suspense
      fallback={
        <div className="adm-operator-page">
          <OperatorHeader current="queue" />
          <main className="adm-page">
            <AdminSkeleton rows={5} />
          </main>
        </div>
      }
    >
      <DeliveryAuthContent />
    </Suspense>
  );
}

async function DeliveryAuthContent() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isDeliveryOrAdmin())) notFound();

  return <DeliveryCheckoutPage isAdmin={await isAdminUser()} />;
}