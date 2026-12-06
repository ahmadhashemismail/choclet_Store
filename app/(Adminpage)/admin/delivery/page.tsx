"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { delevary } from "@/lib/types/delevary";
import DelevaryLoader from "@/app/(component)/delevaryloader/page";
export default  function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<delevary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchDeliveries() {
      try {
        const response = await fetch("/api/neon/accounts/myDeliveries");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error ?? "Could not load deliveries.");
        }

        if (!cancelled) {
          setDeliveries(result as delevary[]);
          setLoadError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load deliveries.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchDeliveries();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="delivery-page">
      <header className="delivery-page__header">
        <div>
          <h1>Deliveries</h1>
          <p>Open a delivery to view its details.</p>
        </div>
      </header>

  {loading && (
            <DelevaryLoader />
              )}
              {!loading && loadError && (
                <>
                  <p className="delivery-empty" aria-live="polite">
                    {loadError}
                  </p>
                </>
              )}
      <section className="delivery-table-card" aria-label="Delivery records">
       {!loading &&
                !loadError && 
                 <div className="delivery-table-scroll">
          <table className="delivery-table">
            <thead>
              <tr>
                <th>Delivery ID</th>
                <th>Delivery account</th>
                <th>Checkout ID</th>
                <th>Accepted</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
            
             
              {  deliveries.map((delivery) => (
                <>
                <tr key={delivery.id}>
                  <td>{delivery.id}</td>
                  <td>{delivery.name}</td>
                  <td>{delivery.checkout_id}</td>
                  <td>
                    <Link href={`/admin/delivery/${delivery.id}`}>
                      View delivery
                    </Link>
                  </td>
                </tr>
                 <p className="delivery-table-card__footer">
          Showing {loading || loadError ? 0 : deliveries.length} deliveries
        </p>
        </>
                ))}
              {!loading && !loadError && !deliveries.length && (
                <tr>
                  <td className="delivery-empty" colSpan={5}>
                    No deliveries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
}
       
      </section>
    </main>
  );
}

