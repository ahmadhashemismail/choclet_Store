import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import { supabaseAdmin } from "@/utils/supabase/admin";
import DeliveryDetails from "./DeliveryDetails";
import DelevaryLoader from "@/app/(component)/delevaryloader/page";

type DeliveryPageProps = {
  params: Promise<{ id: string }>;
};

async function DeliveryContent({ params }: DeliveryPageProps) {
  await auth.protect({ unauthenticatedUrl: "/auth" });

  const { id: idParam } = await params;
  const id = Number(idParam);

  if (!Number.isInteger(id) || id <= 0) notFound();

  const { accountId } = await getAuthState();
  if (!accountId) notFound();

  const accountResult = await pool.query(
    "SELECT name FROM accounts WHERE id = $1",
    [accountId],
  );
  const accountName = String(accountResult.rows[0]?.name ?? "").trim();
  if (!accountName) notFound();

  const supabase = supabaseAdmin();
  const { data: delivery, error } = await supabase
    .from("delevary")
    .select("id, name, checkout_id")
    .eq("id", id)
    .eq("name", accountName)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load delivery: ${error.message}`);
  }
  if (!delivery) notFound();

  const { data: checkout, error: checkoutError } = await supabase
    .from("checkout")
    .select("user_Name, phone_Number, price, created_at, accepted")
    .eq("id", delivery.checkout_id)
    .maybeSingle();

  if (checkoutError) {
    throw new Error(`Could not load checkout: ${checkoutError.message}`);
  }

  return <DeliveryDetails delivery={delivery} checkout={checkout} />;
}

export default function DeliveryPage({ params }: DeliveryPageProps) {
  return (
    <main className="delivery-page">
      <header className="delivery-page__header">
        <div>
          <Link href="/admin/delivery">Back to deliveries</Link>
          <p>Delivery details</p>
        </div>
      </header>
      <Suspense
        fallback={
         <DelevaryLoader/>
        }
      >
        <DeliveryContent params={params} />
      </Suspense>
    </main>
  );
}
