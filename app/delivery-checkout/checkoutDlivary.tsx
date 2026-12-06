"use client";
import Link from "next/link";
import { createDelevaryAction } from "@/app/actions/createDelevaryaction";
import { GetDeliverycheckout } from "@/app/fetchers/Supabase/checkout_user/fetchDelivery";
import { useState, useEffect } from "react";
import type { checkout } from "@/lib/types/checkout";
import DelevaryLoader from "../(component)/delevaryloader/page";
export default function DeliveryCheckoutPage() {
  const [checkouts, setCheckouts] = useState<checkout[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function loadCheckouts() {
      const checkouts = await GetDeliverycheckout();
      setCheckouts(checkouts);
      setLoading(false);
    }

    loadCheckouts();
  }, []);

  const handleAcceptCheckout = async (formData: FormData) => {
    const checkoutId = Number(formData.get("checkout_id"));
    await createDelevaryAction(formData);
    setCheckouts((currentCheckouts) =>
      currentCheckouts.filter((checkout) => checkout.id !== checkoutId),
    );
  };

  return (
    <main className="delivery-page">
      <header className="delivery-page__header">
        <div className="delivery-page__heading">
          <h1>Delivery Checkout</h1>
        </div>
        <Link
          className="delivery-accepted-button"
          href="/delivery-checkout/accepted"
        >
          My accepted checkouts
        </Link>
      </header>

      <section
        className="delivery-table-card"
        aria-label="Checkouts awaiting delivery"
      >
        {loading && <DelevaryLoader />}
        <div className="delivery-table-scroll">
          {checkouts.length > 0 ? (
            <table className="delivery-table">
              <thead>
                <tr>
                  <th>Checkout ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {checkouts.map((checkout) => (
                  <tr key={checkout.id}>
                    <td>{checkout.id}</td>
                    <td>{checkout.user_Name}</td>
                    <td>{checkout.phone_Number}</td>
                    <td>{Number(checkout.price).toFixed(2)}</td>
                    <td>
                      <div className="delivery-table-actions">
                        <form action={handleAcceptCheckout}>
                          <input
                            name="checkout_id"
                            type="hidden"
                            value={checkout.id}
                          />
                          <button
                            className="delivery-mark-button"
                            type="submit"
                          >
                            Accept
                          </button>
                        </form>

                        {checkout.account_id ? (
                          <Link
                            className="delivery-mark-button"
                            href={`/delivery-checkout/customers/${checkout.account_id}`}
                          >
                            Customer orders
                          </Link>
                        ) : (
                          <span>Account not linked</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            !loading && <div>No checkouts found.</div>
          )}
        </div>
      </section>
    </main>
  );
}
