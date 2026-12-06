import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isDeliveryOrAdmin } from "@/lib/auth/admin";
import { getAuthState } from "@/lib/auth/getacountid";
import { pool } from "@/lib/db";
import type { CheckoutItem, checkout } from "@/lib/types/checkout";
import { supabaseAdmin } from "@/utils/supabase/admin";
import DelevaryLoader from "@/app/(component)/delevaryloader/page";

export default function AcceptedCheckoutsPage() {
  return (
    <Suspense
      fallback={
        <main className="delivery-page">
         <DelevaryLoader/>
        </main>
      }
    >
      <AcceptedCheckoutsContent />
    </Suspense>
  );
}

async function AcceptedCheckoutsContent() {
  await auth.protect({ unauthenticatedUrl: "/auth" });
  if (!(await isDeliveryOrAdmin())) notFound();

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

  return (
    <main className="delivery-page customer-orders">
      <header className="customer-orders__header">
        <div className="customer-orders__heading">
          <Link className="customer-orders__back" href="/delivery-checkout">
            Back to delivery checkouts
          </Link>
          <p className="customer-orders__eyebrow">Delivery history</p>
          <h1>My accepted checkouts</h1>
        
        </div>
        <div className="customer-orders__summary">
          <span>Accepted orders</span>
          <strong>{acceptedCheckouts.length}</strong>
        </div>
      </header>

      {!acceptedCheckouts.length ? (
        <div className="customer-orders__empty">
          <span aria-hidden="true" className="customer-orders__empty-mark">
            Box
          </span>
          <h2>No accepted checkouts yet</h2>
          <p>Checkouts you accept will appear here.</p>
        </div>
      ) : (
        <section
          aria-label="Accepted checkouts"
          className="customer-orders__list"
        >
          {acceptedCheckouts.map((order) => {
            const items: CheckoutItem[] = Array.isArray(order.items)
              ? order.items
              : [];
            const orderDate = order.created_at
              ? new Intl.DateTimeFormat("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(order.created_at))
              : "Date unavailable";

            return (
              <article className="customer-order" key={order.id}>
                <header className="customer-order__header">
                  <div>
                    <p className="customer-orders__eyebrow">Checkout</p>
                    <h2>#{order.id}</h2>
                  </div>
                  <div className="customer-order__status-and-date">
                    <span className="customer-order__status is-accepted">
                      Accepted
                    </span>
                    <time
                      className="customer-order__date"
                      dateTime={order.created_at ?? undefined}
                    >
                      {orderDate}
                    </time>
                  </div>
                </header>

                <div className="customer-order__details">
                  <div>
                    <span>Customer</span>
                    <strong>{order.user_Name}</strong>
                  </div>
                  <div>
                    <span>Phone</span>
                    <strong>{order.phone_Number}</strong>
                  </div>
                  <div>
                    <span>Products</span>
                    <strong>{items.length}</strong>
                  </div>
                </div>

                {items.length ? (
                  <div className="customer-order__products">
                    <h3>Order items</h3>
                    <ul className="customer-order__items">
                      {items.map((item) => (
                        <li
                          className="customer-order-item"
                          key={item.product_id}
                        >
                          <div className="customer-order-item__image">
                            {item.image_url ? (
                              <Image
                                alt={item.name}
                                fill
                                sizes="(max-width: 480px) 64px, 84px"
                                src={item.image_url}
                                style={{ objectFit: "cover" }}
                                unoptimized
                              />
                            ) : (
                              <span
                                aria-label={`${item.name} image unavailable`}
                                role="img"
                              >
                                {item.name.charAt(0).toUpperCase() || "?"}
                              </span>
                            )}
                          </div>
                          <div className="customer-order-item__info">
                            <h4>{item.name}</h4>
                            <p>
                              {item.quantity} x $
                              {Number(item.unit_price).toFixed(2)}
                            </p>
                          </div>
                          <strong className="customer-order-item__total">
                            $
                            {(
                              Number(item.unit_price) * Number(item.quantity)
                            ).toFixed(2)}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="customer-order__legacy-note">
                    Product images and details are unavailable for this
                    checkout.
                  </p>
                )}

                <footer className="customer-order__footer">
                  <span>Checkout total</span>
                  <strong>${Number(order.price).toFixed(2)}</strong>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
