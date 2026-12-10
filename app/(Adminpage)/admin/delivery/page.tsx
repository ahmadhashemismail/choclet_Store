"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { delevary } from "@/lib/types/delevary";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminSkeleton,
  AdminStat,
} from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<delevary[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchDeliveries() {
      setLoading(true);
      setLoadError(null);
      try {
        const response = await fetch("/api/neon/accounts/myDeliveries");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error ?? "Could not load deliveries.");
        }

        if (!cancelled) setDeliveries(result as delevary[]);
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
  }, [reloadKey]);

  const filteredDeliveries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return deliveries.filter(
      (delivery) =>
        !query ||
        String(delivery.id).includes(query) ||
        delivery.name.toLowerCase().includes(query) ||
        String(delivery.checkout_id).includes(query),
    );
  }, [deliveries, search]);

  return (
    <main className="adm-page">
      <AdminPageHeader
        actions={
          <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout">
            <Icon name="clipboard" size={16} />
            Open delivery queue
          </Link>
        }
        description="Every checkout assigned to your delivery account, newest first."
        eyebrow="Fulfilment"
        title="Delivery records"
      />

      <div className="adm-stats" aria-label="Delivery summary">
        <AdminStat icon="truck" label="Records" value={deliveries.length} />
        <AdminStat
          icon="search"
          label="Matching"
          value={filteredDeliveries.length}
          hint={search ? "Current search" : "No filter"}
        />
        <AdminStat icon="check-circle" label="Status" value="Accepted" hint="All records" />
      </div>

      <section className="adm-card" aria-label="Delivery records">
        <div className="adm-list-head">
          <div>
            <p className="adm-eyebrow">Delivery history</p>
            <h2>Assigned deliveries</h2>
            <p>Open a record to view the customer and checkout details.</p>
          </div>
          <div className="adm-list-head__tools">
            <label className="adm-search">
              <span className="sr-only">
                Search deliveries by record number, account, or checkout
              </span>
              <Icon className="adm-search__icon" name="search" size={16} />
              <input
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search deliveries"
                type="search"
                value={search}
              />
            </label>
            <span className="adm-count-chip" aria-live="polite">
              {filteredDeliveries.length}
            </span>
          </div>
        </div>

        {loadError ? (
          <AdminErrorState
            message={loadError}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        ) : loading ? (
          <AdminSkeleton rows={5} />
        ) : filteredDeliveries.length === 0 ? (
          <AdminEmptyState
            description={
              deliveries.length
                ? "Try a different record number, account, or checkout ID."
                : "Accept a checkout from the delivery queue and it will appear here."
            }
            icon={search ? "search" : "truck"}
            title={
              deliveries.length ? "No deliveries match your search" : "No deliveries yet"
            }
            action={
              search ? (
                <button
                  className="adm-btn adm-btn--ghost"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  Clear search
                </button>
              ) : (
                <Link className="adm-btn adm-btn--primary" href="/delivery-checkout">
                  Go to delivery queue
                </Link>
              )
            }
          />
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">Delivery</th>
                  <th scope="col">Account</th>
                  <th scope="col">Checkout</th>
                  <th scope="col">Status</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeliveries.map((delivery) => (
                  <tr key={delivery.id}>
                    <td data-label="Delivery">
                      <span className="adm-id">#{delivery.id}</span>
                    </td>
                    <td data-label="Account">
                      <span className="adm-cell-text">{delivery.name}</span>
                    </td>
                    <td data-label="Checkout">
                      <span className="adm-id adm-id--soft">#{delivery.checkout_id}</span>
                    </td>
                    <td data-label="Status">
                      <span className="adm-pill adm-pill--ok">
                        <Icon name="check" size={13} />
                        Accepted
                      </span>
                    </td>
                    <td className="adm-table__actions" data-label="Details">
                      <div className="adm-row-actions">
                        <Link
                          className="adm-row-action"
                          href={`/admin/delivery/${delivery.id}`}
                        >
                          <Icon name="eye" size={14} />
                          View delivery
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
