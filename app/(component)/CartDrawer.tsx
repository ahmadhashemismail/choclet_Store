"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@clerk/nextjs";
import { useStorefront } from "@/app/(component)/StorefrontContext";
import {
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
} from "@/app/(component)/Icons";
import ProductChocolateArt from "@/app/(component)/ProductChocolateArt/page";
import { getOrderTotals } from "@/lib/pricing";

export default function CartDrawer() {
  const { isSignedIn } = useAuth();
  const {
    isBagOpen,
    closeBag,
    bagItems,
    bagCount,
    bagLoading,
    bagError,
    bagActionError,
    savingProductIds,
    updateBagItemQuantity,
    removeBagItem,
    removingProductIds,
  } = useStorefront();

  const subtotal = bagItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity || 0),
    0,
  );
  const { estimatedTax, orderTotal } = getOrderTotals(subtotal);

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeBag();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBagOpen, closeBag]);

  if (!isBagOpen) return null;

  return (
    <div
      className="bag-drawer__backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeBag();
      }}
    >
      <aside
        className="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Your chocolate bag"
      >
        <div className="bag-drawer__handle" aria-hidden="true" />
        <header className="bag-drawer__header">
          <div>
            <h2>Your bag</h2>
            <p>
              {bagCount} {bagCount === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            className="bag-drawer__close"
            aria-label="Close bag"
            onClick={closeBag}
          >
            Close
          </button>
        </header>

        <div className="bag-drawer__body">
          {!isSignedIn ? (
            <div className="bag-drawer__empty">
              <span className="bag-drawer__empty-icon" aria-hidden="true">
                <ShoppingBagIcon size={22} />
              </span>
              <h3>Sign in to view your bag</h3>
              <p>
                Keep your favorite chocolates saved across devices and check out
                when you are ready.
              </p>
              <Link
                href="/auth"
                className="cacao-pill-btn cacao-pill-btn--primary"
                onClick={closeBag}
              >
                Sign in
              </Link>
              <Link
                href="/#shop"
                className="bag-drawer__back-link"
                onClick={closeBag}
              >
                Explore chocolates
              </Link>
            </div>
          ) : bagLoading && bagItems.length === 0 ? (
            <div className="bag-drawer__loading" role="status">
              <p>Loading your bag...</p>
            </div>
          ) : bagError ? (
            <p className="bag-drawer__error" role="alert">
              {bagError}
            </p>
          ) : bagItems.length === 0 ? (
            <div className="bag-drawer__empty">
              <span className="bag-drawer__empty-icon" aria-hidden="true">
                <ShoppingBagIcon size={22} />
              </span>
              <h3>Your bag is still empty</h3>
              <p>
                Find a single-origin bar or truffle box from our shop to get
                started.
              </p>
              <Link
                href="/#shop"
                className="cacao-pill-btn cacao-pill-btn--primary"
                onClick={closeBag}
              >
                Back to shop
              </Link>
            </div>
          ) : (
            <ul className="bag-drawer__list">
              {bagItems.map((item) => {
                const isRemoving = removingProductIds.has(item.id);
                const isSaving = savingProductIds.has(item.id);
                return (
                  <li className="bag-drawer__item" key={item.id}>
                    <Link
                      href={`/${item.id}`}
                      className="bag-drawer__thumb"
                      onClick={closeBag}
                      aria-label={`View ${item.name}`}
                    >
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          width={76}
                          height={95}
                          unoptimized
                        />
                      ) : (
                        <ProductChocolateArt />
                      )}
                    </Link>

                    <div className="bag-drawer__meta">
                      <Link
                        href={`/${item.id}`}
                        className="bag-drawer__name"
                        onClick={closeBag}
                      >
                        {item.name}
                      </Link>
                      <p className="bag-drawer__unit">
                        ${Number(item.price).toFixed(2)} each
                      </p>

                      <div className="bag-drawer__controls">
                        <div
                          className="bag-drawer__qty"
                          aria-label={`Quantity for ${item.name}`}
                        >
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            disabled={isRemoving || isSaving || item.quantity <= 1}
                            onClick={() =>
                              updateBagItemQuantity(item.id, item.quantity - 1)
                            }
                          >
                            <MinusIcon size={22} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            disabled={isRemoving || isSaving}
                            onClick={() =>
                              updateBagItemQuantity(item.id, item.quantity + 1)
                            }
                          >
                            <PlusIcon size={22} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="bag-drawer__remove"
                          aria-label={`Remove ${item.name} from bag`}
                          disabled={isRemoving || isSaving}
                          onClick={() => void removeBagItem(item.id)}
                        >
                          <Trash2Icon size={22} />
                        </button>
                      </div>
                      {isSaving && <span className="bag-drawer__saving" role="status">Saving...</span>}
                    </div>

                    <strong className="bag-drawer__line-total">
                      $
                      {(
                        Number(item.price) * Number(item.quantity || 0)
                      ).toFixed(2)}
                    </strong>
                  </li>
                );
              })}
            </ul>
          )}
          {bagActionError && <p className="bag-drawer__error" role="alert">{bagActionError}</p>}
        </div>

        {isSignedIn && bagItems.length > 0 && (
          <footer className="bag-drawer__footer">
            <div className="bag-drawer__subtotal">
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div className="bag-drawer__subtotal"><span>Estimated tax</span><strong>${estimatedTax.toFixed(2)}</strong></div>
            <div className="bag-drawer__subtotal bag-drawer__total"><span>Total</span><strong>${orderTotal.toFixed(2)}</strong></div>
            <p className="bag-drawer__note">Estimated tax is calculated at 8% and may vary at checkout.</p>
            <div className="bag-drawer__actions">
              <Link
                href="/Checkout"
                className="cacao-pill-btn cacao-pill-btn--primary bag-drawer__checkout"
                onClick={closeBag}
              >
                Checkout
              </Link>
              <Link
                href="/cartPage"
                className="cacao-pill-btn cacao-pill-btn--secondary"
                onClick={closeBag}
              >
                Full bag
              </Link>
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
}
