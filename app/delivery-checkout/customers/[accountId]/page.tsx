import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isDeliveryOrAdmin } from "@/lib/auth/admin";
import { supabaseAdmin } from "@/utils/supabase/admin";
import type { CheckoutItem } from "@/lib/types/checkout";
import DelevaryLoader from "@/app/(component)/delevaryloader/page";
export default function CustomerOrdersPage({
  params,
}: {
  params: Promise<{ accountId: string }>;
}) {
  return (
    <Suspense
      fallback={

          <DelevaryLoader/>
        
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

  const { accountId: accountIdParam } = await params;
  const accountId = Number(accountIdParam);
  if (!Number.isInteger(accountId) || accountId <= 0) notFound();

  const { data: orders, error } = await supabaseAdmin()
    .from("checkout")
    .select("id, user_Name, phone_Number, price, created_at, accepted, items")
    .eq("account_id", accountId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not load customer orders: ${error.message}`);
  }

  return (
    <main className="delivery-page customer-orders">
      <header className="customer-orders__header">
        <div className="customer-orders__heading">
          <Link className="customer-orders__back" href="/delivery-checkout">
            Back to delivery checkouts
          </Link>
          <p className="customer-orders__eyebrow">Customer history</p>
          <h1>Customer orders</h1>
          <p className="customer-orders__account">
            Order history for account <strong>#{accountId}</strong>
          </p>
        </div>
        <div className="customer-orders__summary">
          <span>Total orders</span>
          <strong>{orders?.length ?? 0}</strong>
        </div>
      </header>

      <section className="customer-orders__list" aria-label="Customer orders">
        {!orders?.length ? (
          <div className="customer-orders__empty">
            <span aria-hidden="true" className="customer-orders__empty-mark">
              Box
            </span>
            <h2>No orders yet</h2>
            <p>Orders for this customer will appear here.</p>
          </div>
        ) : (
          orders.map((order) => {
            const items = Array.isArray(order.items)
              ? (order.items as CheckoutItem[])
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
                    <p className="customer-orders__eyebrow">Order</p>
                    <h2>#{order.id}</h2>
                  </div>
                  <div className="customer-order__status-and-date">
                    <span
                      className={`customer-order__status${order.accepted ? " is-accepted" : ""}`}
                    >
                      {order.accepted ? "Accepted" : "Awaiting delivery"}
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
                      <li className="customer-order-item" key={item.product_id}>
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
                            <span aria-label={`${item.name} image unavailable`} role="img">
                              {item.name.charAt(0).toUpperCase() || "?"}
                            </span>
                          )}
                        </div>
                        <div className="customer-order-item__info">
                          <h4>{item.name}</h4>
                          <p>
                            {item.quantity} x ${Number(item.unit_price).toFixed(2)}
                          </p>
                        </div>
                        <strong className="customer-order-item__total">
                          ${(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}
                        </strong>
                      </li>
                    ))}
                    </ul>
                  </div>
                ) : (
                  <p className="customer-order__legacy-note">
                    Product images and details are unavailable for this older order.
                  </p>
                )}

                <footer className="customer-order__footer">
                  <span>Order total</span>
                  <strong>${Number(order.price).toFixed(2)}</strong>
                </footer>
              </article>
            );
          })
        )}
      </section>
    </main>
  );
}
