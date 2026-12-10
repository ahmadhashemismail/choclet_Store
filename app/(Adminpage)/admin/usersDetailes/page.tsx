"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GetaccountById } from "@/app/fetchers/accounts/fetchusers";
import {
  GetCartProduct,
  getUserProductById,
} from "@/app/fetchers/accounts/fetchUserCartDetailes";
import type { account } from "@/lib/types/account";
import type { Product } from "@/lib/types/product";
import { AdminEmptyState, AdminErrorState, AdminSkeleton } from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";
import { initials, money } from "@/app/components/admin/format";

type CartRow = { product_id: number; quantity: number };
type UserCartLine = { product: Product; quantity: number };

export default function Usersdetailpage() {
  return (
    <Suspense
      fallback={
        <main className="adm-page">
          <AdminSkeleton rows={4} variant="cards" />
        </main>
      }
    >
      <UsersdetailContent />
    </Suspense>
  );
}

function UsersdetailContent() {
  const searchParams = useSearchParams();
  const accountId = Number(searchParams.get("accountId"));
  const invalidAccountId = !Number.isInteger(accountId) || accountId <= 0;
  const [user, setUser] = useState<account | null>(null);
  const [cartLines, setCartLines] = useState<UserCartLine[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!Number.isInteger(accountId) || accountId <= 0) return;

    let cancelled = false;

    async function loadUser(id: number) {
      setLoading(true);
      setError(null);
      try {
        const [accountDetails, cartRows] = await Promise.all([
          GetaccountById(id),
          GetCartProduct(id) as Promise<CartRow[]>,
        ]);
        const details = await Promise.all(
          cartRows.map(async (row) => ({
            product: await getUserProductById(row.product_id),
            quantity: row.quantity,
          })),
        );
        if (!cancelled) {
          setUser(accountDetails);
          setCartLines(details);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load this user’s details.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadUser(accountId);

    return () => {
      cancelled = true;
    };
  }, [accountId, reloadKey]);

  const itemCount = cartLines.reduce((total, line) => total + line.quantity, 0);
  const cartValue = cartLines.reduce(
    (total, line) => total + Number(line.product.price) * line.quantity,
    0,
  );

  return (
    <main className="adm-page">
      <Link className="adm-back" href="/admin/users">
        <Icon name="arrow-left" size={15} />
        Back to users
      </Link>

      {invalidAccountId ? (
        <AdminErrorState
          action={
            <Link className="adm-btn adm-btn--ghost adm-btn--sm" href="/admin/users">
              Back to users
            </Link>
          }
          message="This user link has an invalid account ID."
        />
      ) : loading ? (
        <div className="adm-detail-loading">
          <div className="adm-profile adm-profile--loading">
            <span className="adm-skeleton__thumb adm-skeleton__thumb--lg" />
            <span className="adm-skeleton__bars">
              <span className="adm-skeleton__bar adm-skeleton__bar--wide" />
              <span className="adm-skeleton__bar" />
            </span>
          </div>
          <AdminSkeleton rows={4} variant="list" />
        </div>
      ) : error ? (
        <AdminErrorState
          action={
            <Link className="adm-btn adm-btn--ghost adm-btn--sm" href="/admin/users">
              Back to users
            </Link>
          }
          message={error}
          onRetry={
            Number.isInteger(accountId) && accountId > 0
              ? () => setReloadKey((key) => key + 1)
              : undefined
          }
        />
      ) : user ? (
        <div className="adm-detail">
          <nav aria-label="Breadcrumb" className="adm-breadcrumb">
            <Link href="/admin/users">Users</Link>
            <span aria-hidden="true">/</span>
            <span>Account details</span>
          </nav>

          <section className="adm-profile">
            {user.imageUrl ? (
              <Image
                alt=""
                className="adm-profile__avatar"
                height={80}
                src={user.imageUrl}
                unoptimized
                width={80}
              />
            ) : (
              <span aria-hidden="true" className="adm-profile__avatar">
                {initials(user.name || user.email)}
              </span>
            )}

            <div className="adm-profile__body">
              <p className="adm-eyebrow">Customer account</p>
              <h1 className="adm-profile__name">{user.name || "Name not provided"}</h1>
              <a className="adm-profile__email" href={`mailto:${user.email}`}>
                <Icon name="mail" size={14} />
                {user.email}
              </a>
            </div>

            <div className="adm-profile__meta">
              <span>Account ID</span>
              <strong>#{user.id}</strong>
            </div>
          </section>

          <section className="adm-card adm-cart-section">
            <div className="adm-list-head">
              <div>
                <p className="adm-eyebrow">Shopping activity</p>
                <h2>Cart items</h2>
                <p>Products this customer has ready to checkout.</p>
              </div>
              <div className="adm-list-head__stats">
                <span className="adm-pill adm-pill--muted">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
                {cartLines.length > 0 && (
                  <span className="adm-price">{money(cartValue)}</span>
                )}
              </div>
            </div>

            {cartLines.length ? (
              <div className="adm-cart">
                {cartLines.map(({ product, quantity }) => (
                  <article className="adm-cart__row" key={product.id}>
                    {product.image_url ? (
                      <Image
                        alt={product.name}
                        className="adm-cart__image"
                        height={64}
                        src={product.image_url}
                        unoptimized
                        width={64}
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="adm-cart__image"
                      >
                        {product.name.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <div className="adm-cart__body">
                      <h3>{product.name}</h3>
                      <p>
                        {quantity} {quantity === 1 ? "unit" : "units"} ×{" "}
                        {money(product.price)}
                      </p>
                    </div>

                    <strong className="adm-cart__price">
                      {money(Number(product.price) * quantity)}
                    </strong>
                  </article>
                ))}
              </div>
            ) : (
              <AdminEmptyState
                description="Products added by this user will appear here."
                icon="box"
                title="This cart is empty"
              />
            )}
          </section>
        </div>
      ) : (
        <AdminEmptyState
          action={
            <Link className="adm-btn adm-btn--ghost adm-btn--sm" href="/admin/users">
              Back to users
            </Link>
          }
          description="This account may have been removed or is no longer available."
          icon="user"
          title="Account not found"
        />
      )}
    </main>
  );
}
