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

type CartRow = { product_id: number; quantity: number };
type UserCartLine = { product: Product; quantity: number };

export default function Usersdetailpage() {
  return (
    <Suspense fallback={<main className="admin-user-detail"><p>Loading account...</p></main>}>
      <UsersdetailContent />
    </Suspense>
  );
}

function UsersdetailContent() {
  const searchParams = useSearchParams();
  const accountId = Number(searchParams.get("accountId"));
  const [user, setUser] = useState<account | null>(null);
  const [cartLines, setCartLines] = useState<UserCartLine[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function users(id: number) {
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

    if (!Number.isInteger(accountId) || accountId <= 0) {
      setError("This user link has an invalid account ID.");
      setLoading(false);
    } else {
      void users(accountId);
    }

    return () => {
      cancelled = true;
    };
  }, [accountId]);

  const itemCount = cartLines.reduce((total, line) => total + line.quantity, 0);

  return (
    <main className="admin-user-detail">
      <header className="admin-user-detail__topbar">
        <Link className="admin-user-detail__back" href="/admin/users">
          <span aria-hidden="true">&lt;-</span> Back to users
        </Link>
      </header>

      {loading ? (
        <div className="admin-user-detail__message">Loading user details...</div>
      ) : error ? (
        <div className="admin-user-detail__message admin-user-detail__message--error" role="alert">
          {error}
        </div>
      ) : user ? (
        <div className="admin-user-detail__content">
          <div className="admin-user-detail__breadcrumb">
            <Link href="/admin/users">Users</Link>
            <span aria-hidden="true">/</span>
            <span>Account details</span>
          </div>

          <section className="admin-user-profile">
            {user.imageUrl ? (
              <Image
                alt=""
                className="admin-user-profile__avatar"
                height={72}
                src={user.imageUrl}
                unoptimized
                width={72}
              />
            ) : (
              <div className="admin-user-profile__avatar" aria-hidden="true">
                {(user.name || user.email).trim().charAt(0).toUpperCase()}
              </div>
            )}
            <div className="admin-user-profile__identity">
              <span className="admin-user-profile__eyebrow">CUSTOMER ACCOUNT</span>
              <h1>{user.name || "Name not provided"}</h1>
              <p>{user.email}</p>
            </div>
            <div className="admin-user-profile__id">
              <span>ACCOUNT ID</span>
              <strong>#{user.id}</strong>
            </div>
          </section>

          <section className="admin-user-detail__section">
            <div className="admin-user-detail__section-heading">
              <div>
                <span className="admin-user-detail__eyebrow">SHOPPING ACTIVITY</span>
                <h2>Cart items</h2>
              </div>
              <span className="admin-user-detail__item-count">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>

            {cartLines.length ? (
              <div className="admin-user-cart">
                {cartLines.map(({ product, quantity }) => (
                  <article className="admin-user-cart__row" key={product.id}>
                    {product.image_url ? (
                      <Image
                        alt={product.name}
                        className="admin-user-cart__image"
                        height={76}
                        src={product.image_url}
                        unoptimized
                        width={76}
                      />
                    ) : (
                      <span className="admin-user-cart__image admin-user-cart__image--empty" aria-hidden="true">
                        {product.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="admin-user-cart__product">
                      <h3>{product.name}</h3>
                      <span>{quantity} {quantity === 1 ? "unit" : "units"}</span>
                    </div>
                    <strong className="admin-user-cart__price">
                      ${(Number(product.price) * quantity).toFixed(2)}
                    </strong>
                  </article>
                ))}
              </div>
            ) : (
              <div className="admin-user-detail__empty">
                <span aria-hidden="true">▧</span>
                <h3>This cart is empty</h3>
                <p>Products added by this user will appear here.</p>
              </div>
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
}
