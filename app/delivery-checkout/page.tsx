import { auth } from "@clerk/nextjs/server";
import { isDeliveryOrAdmin } from "@/lib/auth/admin";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DeliveryCheckoutPage from "./checkoutDlivary";
import DelevaryLoader from "../(component)/delevaryloader/page";

export default function DeliveryAuthPage() {
  return (
    <Suspense
      fallback={
        <main className="delivery-page">
          <DelevaryLoader/>
        </main>
      }
    >
      <DeliveryAuthContent />
    </Suspense>
  );
}

async function DeliveryAuthContent() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isDeliveryOrAdmin())) notFound();

  return <DeliveryCheckoutPage />;
}