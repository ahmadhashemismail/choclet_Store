import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isAdminUser, isDeliveryOrAdmin } from "@/lib/auth/admin";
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

export default function CustomerOrdersPage({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="adm-operator-page">
          <OperatorHeader current="queue" />
          <main className="adm-page">
            <AdminSkeleton rows={4} variant="cards" />
          </main>
        </div>
      }
    >
      <CustomerOrdersContent params={params} />
    </Suspense>
  );
}

async function CustomerOrdersContent({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isDeliveryOrAdmin())) notFound();
  const isAdmin = await isAdminUser();

  const { accountId: accountIdParam } = await params;
  const accountId = Number(accountIdParam);
  if (!Number.isInteger(accountId) || accountId <= 0) notFound();

  const { data: orders, error } = await supabaseAdmin()
    .from("checkout")
    .select("id, account_id, user_Name, phone_Number, price, created_at, accepted, items")
    .eq("account_id", accountId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load customer orders: ${error.message}`);
  }

  const orderList = (orders ?? []) as checkout[];
  const totalValue = orderList.reduce(
    (total, order) => total + Number(order.price),
    0,
  );
  const acceptedCount = orderList.filter((order) => order.accepted).length;

  return (
    <div className="adm-operator-page">
      <OperatorHeader current="queue" isAdmin={isAdmin} />
      <main className="adm-page">
        <AdminPageHeader
          actions={
            <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout">
              <Icon name="arrow-left" size={15} />
              Back to queue
            </Link>
          }
          description={`Order history for account #${accountId}, newest first.`}
          eyebrow="Customer history"
          title="Customer orders"
        />

        <div className="adm-stats" aria-label="Customer order summary">
          <AdminStat icon="package" label="Orders" value={orderList.length} />
          <AdminStat icon="check-circle" label="Accepted" value={acceptedCount} />
          <AdminStat icon="tag" label="Total value" value={money(totalValue)} />
        </div>

        {!orderList.length ? (
          <AdminEmptyState
            description="Orders for this customer will appear here after checkout."
            icon="box"
            title="No orders yet"
            action={
              <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout">
                Back to delivery queue
              </Link>
            }
          />
        ) : (
          <section aria-label="Customer orders" className="adm-orders">
            {orderList.map((order) => (
              <OrderCard
                eyebrow="Order"
                key={order.id}
                order={order}
                status={order.accepted ? "accepted" : "awaiting"}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
