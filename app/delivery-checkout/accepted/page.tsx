import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isAdminUser, isDeliveryOrAdmin } from "@/lib/auth/admin";
import { getAuthState } from "@/lib/auth/getacountid";
import { supabaseAdmin } from "@/utils/supabase/admin";
import type { checkout } from "@/lib/types/checkout";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import {
  AdminEmptyState,
  AdminSkeleton,
  AdminStat,
} from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";
import OperatorHeader from "@/app/components/admin/OperatorHeader";
import OrderCard from "@/app/components/admin/OrderCard";
import { money } from "@/app/components/admin/format";

export default function AcceptedCheckoutsPage() {
  return (
    <Suspense
      fallback={
        <div className="adm-operator-page">
          <OperatorHeader current="accepted" />
          <main className="adm-page">
            <AdminSkeleton rows={4} variant="cards" />
          </main>
        </div>
      }
    >
      <AcceptedCheckoutsContent />
    </Suspense>
  );
}

async function AcceptedCheckoutsContent() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isDeliveryOrAdmin())) notFound();
  const isAdmin = await isAdminUser();

  const { accountId } = await getAuthState();
  if (!accountId) notFound();

  const supabase = supabaseAdmin();
  const { data: deliveries, error: deliveriesError } = await supabase
    .from("checkout")
    .select("id")
    .eq("delivary_id", accountId);

  if (deliveriesError) {
    throw new Error(
      `Could not load accepted deliveries: ${deliveriesError.message}`,
    );
  }

  const checkoutIds = [
    ...new Set(
      (deliveries ?? [])
        .map((delivery) => Number(delivery.id))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  ];

  let acceptedCheckouts: checkout[] = [];
  if (checkoutIds.length) {
    const { data, error } = await supabase
      .from("checkout")
      .select("id, account_id, user_Name, phone_Number, price, created_at, accepted, items")
      .in("id", checkoutIds)
      .eq("accepted", true)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Could not load accepted checkouts: ${error.message}`);
    }

    acceptedCheckouts = (data ?? []) as checkout[];
  }

  const totalValue = acceptedCheckouts.reduce(
    (total, order) => total + Number(order.price),
    0,
  );
  const productLines = acceptedCheckouts.reduce(
    (total, order) => total + (Array.isArray(order.items) ? order.items.length : 0),
    0,
  );

  return (
    <div className="adm-operator-page">
      <OperatorHeader current="accepted" isAdmin={isAdmin} />
      <main className="adm-page">
        <AdminPageHeader
          actions={
            <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout">
              <Icon name="clipboard" size={16} />
              Back to queue
            </Link>
          }
          description="Every checkout you have claimed, with its customer, items, and total."
          eyebrow="Delivery history"
          title="Accepted deliveries"
        />

        <div className="adm-stats" aria-label="Accepted delivery summary">
          <AdminStat icon="check-circle" label="Accepted orders" value={acceptedCheckouts.length} />
          <AdminStat icon="package" label="Product lines" value={productLines} />
          <AdminStat icon="tag" label="Total value" value={money(totalValue)} />
        </div>

        {!acceptedCheckouts.length ? (
          <AdminEmptyState
            description="Checkouts you accept from the delivery queue will appear here."
            icon="box"
            title="No accepted deliveries yet"
            action={
              <Link className="adm-btn adm-btn--primary" href="/delivery-checkout">
                Open delivery queue
              </Link>
            }
          />
        ) : (
          <section aria-label="Accepted deliveries" className="adm-orders">
            {acceptedCheckouts.map((order) => (
              <OrderCard
                eyebrow="Checkout"
                key={order.id}
                order={order}
                status="accepted"
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
