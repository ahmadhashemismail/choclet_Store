"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { createDelevaryAction } from "@/app/actions/createDelevaryaction";
import { GetDeliverycheckout } from "@/app/fetchers/Supabase/checkout_user/fetchDelivery";
import type { checkout } from "@/lib/types/checkout";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminSkeleton,
  AdminStat,
} from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";
import OperatorHeader from "@/app/components/admin/OperatorHeader";
import { money } from "@/app/components/admin/format";

function AcceptButton() {
  const { pending } = useFormStatus();
  return (
    <button className="adm-btn adm-btn--primary adm-btn--sm" disabled={pending} type="submit">
      {pending ? "Accepting…" : "Accept"}
    </button>
  );
}

export default function DeliveryCheckoutPage({ isAdmin = false }: { isAdmin?: boolean }) {
  const [checkouts, setCheckouts] = useState<checkout[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCheckouts() {
      setLoading(true);
      setError(null);
      try {
        const result = await GetDeliverycheckout();
        if (!cancelled) setCheckouts(result);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the delivery queue.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCheckouts();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filteredCheckouts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return checkouts.filter(
      (checkout) =>
        !query ||
        String(checkout.id).includes(query) ||
        checkout.user_Name.toLowerCase().includes(query) ||
        String(checkout.phone_Number).includes(query),
    );
  }, [checkouts, search]);

  const queueValue = checkouts.reduce(
    (total, checkout) => total + Number(checkout.price),
    0,
  );

  const handleAcceptCheckout = async (formData: FormData) => {
    const checkoutId = Number(formData.get("checkout_id"));
    setActionError(null);
    setNotice(null);

    try {
      await createDelevaryAction(formData);
      setCheckouts((current) =>
        current.filter((checkout) => checkout.id !== checkoutId),
      );
      setNotice(`Checkout #${checkoutId} accepted and added to delivery records.`);
    } catch (acceptError) {
      setActionError(
        acceptError instanceof Error
          ? acceptError.message
          : "Could not accept this checkout. Please try again.",
      );
    }
  };

  return (
    <div className="adm-operator-page">
      <OperatorHeader current="queue" isAdmin={isAdmin} />
      <main className="adm-page">
        <AdminPageHeader
          actions={
            <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout/accepted">
              <Icon name="check-circle" size={16} />
              Accepted deliveries
            </Link>
          }
          description="Claim a paid checkout, then deliver it. Accepted orders move to your delivery history."
          eyebrow="Delivery desk"
          title="Delivery queue"
        />

        <div className="adm-stats" aria-label="Queue summary">
          <AdminStat icon="clipboard" label="Waiting" value={checkouts.length} />
          <AdminStat
            icon="search"
            label="Matching"
            value={filteredCheckouts.length}
            hint={search ? "Current search" : "No filter"}
          />
          <AdminStat
            icon="package"
            label="Queue value"
            value={money(queueValue)}
            hint="Before delivery"
          />
        </div>

        {actionError && (
          <div className="adm-alert adm-alert--error" role="alert">
            <span aria-hidden="true" className="adm-alert__icon">
              <Icon name="alert" size={19} />
            </span>
            <div className="adm-alert__body">
              <strong>Checkout not accepted</strong>
              <p>{actionError}</p>
            </div>
          </div>
        )}

        {notice && (
          <div aria-live="polite" className="adm-alert adm-alert--ok" role="status">
            <span aria-hidden="true" className="adm-alert__icon">
              <Icon name="check-circle" size={19} />
            </span>
            <div className="adm-alert__body">
              <strong>Delivery accepted</strong>
              <p>{notice}</p>
            </div>
          </div>
        )}

        <section className="adm-card" aria-label="Checkouts awaiting delivery">
          <div className="adm-list-head">
            <div>
              <p className="adm-eyebrow">Awaiting delivery</p>
              <h2>Paid checkouts</h2>
              <p>Newest checkouts are shown first.</p>
            </div>
            <div className="adm-list-head__tools">
              <label className="adm-search">
                <span className="sr-only">
                  Search checkouts by ID, customer, or phone
                </span>
                <Icon className="adm-search__icon" name="search" size={16} />
                <input
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search checkouts"
                  type="search"
                  value={search}
                />
              </label>
              <span className="adm-count-chip" aria-live="polite">
                {filteredCheckouts.length}
              </span>
            </div>
          </div>

          {error ? (
            <AdminErrorState
              message={error}
              onRetry={() => setReloadKey((key) => key + 1)}
            />
          ) : loading ? (
            <AdminSkeleton rows={5} />
          ) : filteredCheckouts.length === 0 ? (
            <AdminEmptyState
              description={
                checkouts.length
                  ? "Try a different checkout ID, customer name, or phone number."
                  : "New paid checkouts will appear here as customers complete their orders."
              }
              icon={search ? "search" : "clipboard"}
              title={
                checkouts.length
                  ? "No checkouts match your search"
                  : "The queue is clear"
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
                  <Link className="adm-btn adm-btn--ghost" href="/delivery-checkout/accepted">
                    View accepted deliveries
                  </Link>
                )
              }
            />
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">Checkout</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Price</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCheckouts.map((checkout) => (
                    <tr key={checkout.id}>
                      <td data-label="Checkout">
                        <span className="adm-id">#{checkout.id}</span>
                      </td>
                      <td data-label="Customer">
                        <span className="adm-cell-text">{checkout.user_Name}</span>
                      </td>
                      <td data-label="Phone">
                        <a
                          className="adm-inline-link"
                          href={`tel:${checkout.phone_Number}`}
                        >
                          <Icon name="phone" size={13} />
                          {checkout.phone_Number}
                        </a>
                      </td>
                      <td data-label="Price">
                        <span className="adm-price">{money(checkout.price)}</span>
                      </td>
                      <td className="adm-table__actions" data-label="Actions">
                        <div className="adm-row-actions">
                          <form action={handleAcceptCheckout}>
                            <input
                              name="checkout_id"
                              type="hidden"
                              value={checkout.id}
                            />
                            <AcceptButton />
                          </form>

                          {checkout.account_id ? (
                            <Link
                              className="adm-row-action"
                              href={`/delivery-checkout/customers/${checkout.account_id}`}
                            >
                              <Icon name="users" size={14} />
                              Customer orders
                            </Link>
                          ) : (
                            <span className="adm-muted adm-muted--inline">
                              Account not linked
                            </span>
                          )}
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
    </div>
  );
}
