"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import Header from "@/app/(component)/Header/page";
import ProductChocolateArt from "@/app/(component)/ProductChocolateArt/page";
import UndoToast from "@/app/components/UndoToast";
import { useStorefront } from "@/app/(component)/StorefrontContext";
import { getOrderTotals } from "@/lib/pricing";
import { ArrowRightIcon, MinusIcon, PlusIcon, Trash2Icon } from "@/app/(component)/Icons";
import type { StorefrontProduct } from "@/app/(component)/StorefrontContext";

type UndoItem = { product: StorefrontProduct; quantity: number };

function EmptyBagArt() {
  return (
    <svg className="cart-empty__illustration" viewBox="0 0 132 104" aria-hidden="true">
      <path d="M31 34h70l8 58H23l8-58Z" fill="#D9A05B" />
      <path d="M42 37c0-15 10-26 24-26s24 11 24 26" fill="none" stroke="#3A211A" strokeWidth="5" strokeLinecap="round" />
      <path d="M41 53h50M47 67h38M53 81h26" stroke="#FFF8EC" strokeWidth="4" strokeLinecap="round" />
      <circle cx="16" cy="28" r="5" fill="#8F5224" />
      <circle cx="115" cy="19" r="3" fill="#8F5224" />
    </svg>
  );
}

function CartSkeleton() {
  return (
    <ul className="cart-list__items" aria-label="Loading bag items" aria-busy="true">
      {Array.from({ length: 3 }, (_, index) => (
        <li className="cart-line cart-line--skeleton" key={index}>
          <span className="cart-skeleton cart-skeleton--image" />
          <span className="cart-skeleton-copy"><i /><i /><i /></span>
          <span className="cart-skeleton cart-skeleton--controls" />
        </li>
      ))}
    </ul>
  );
}

export default function CartItem() {
  const { isLoaded, isSignedIn } = useAuth();
  const {
    bagItems, bagLoading, bagError, bagActionError, savingProductIds,
    removingProductIds, refreshBag, updateBagItemQuantity, removeBagItem,
    restoreBagItem, toggleFavorite,
  } = useStorefront();
  const [actionError, setActionError] = useState<string | null>(null);
  const [undoItem, setUndoItem] = useState<UndoItem | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current); }, []);

  const itemCount = bagItems.reduce((count, item) => count + Number(item.quantity || 0), 0);
  const subtotal = bagItems.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity || 0), 0);
  const { estimatedTax, orderTotal } = getOrderTotals(subtotal);

  async function handleRemove(item: StorefrontProduct) {
    setActionError(null);
    try {
      await removeBagItem(item.id);
      setUndoItem({ product: item, quantity: item.quantity });
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndoItem(null), 6000);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not remove this chocolate. Try again.");
    }
  }

  async function handleUndo() {
    if (!undoItem) return;
    const item = undoItem;
    setUndoItem(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    try {
      await restoreBagItem(item.product, item.quantity);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not restore this chocolate.");
    }
  }

  async function saveForLater(item: StorefrontProduct) {
    setActionError(null);
    try {
      await toggleFavorite(item.id, true);
      await removeBagItem(item.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not save this chocolate for later.");
    }
  }

  const summary = (
    <aside id="cart-order-summary" className="cart-summary" aria-label="Bag summary">
      <p className="cacao-eyebrow">Your order</p>
      <h2>Order summary</h2>
      <div className="cart-summary__row"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
      <div className="cart-summary__row"><span>Estimated tax</span><strong>${estimatedTax.toFixed(2)}</strong></div>
      <div className="cart-summary__rule" />
      <div className="cart-summary__total"><span>Total</span><strong>${orderTotal.toFixed(2)}</strong></div>
      <p className="cart-summary__note">Estimated tax is calculated at 8% and may vary at checkout.</p>
      <Link className="cart-button" href="/Checkout">Continue to checkout <ArrowRightIcon size={18} /></Link>
      <Link className="cart-continue" href="/#shop">Continue shopping</Link>
    </aside>
  );

  return (
    <main className="storefront cart-page cacao-cart-page">
      <Header />
      <section className="cart-content" aria-label="Shopping bag">
        <div className="cart-main">
          <div className="cart-list__heading">
            <div><p className="cacao-eyebrow">CACAO · CHOCOLATE HOUSE</p><h1>Your bag</h1></div>
            {isSignedIn && <span className="cart-list__count">{itemCount} {itemCount === 1 ? "item" : "items"}</span>}
          </div>

          {!isLoaded || bagLoading ? <CartSkeleton /> : !isSignedIn ? (
            <div className="cart-state cart-state--empty">
              <EmptyBagArt /><h2>Your bag is waiting</h2>
              <p>Sign in to see the chocolates you have tucked away.</p>
              <Link className="cart-button" href="/auth">Sign in</Link>
            </div>
          ) : bagError ? (
            <div className="cart-state" role="alert"><p>{bagError}</p><button className="cart-button" type="button" onClick={() => void refreshBag()}>Try again</button></div>
          ) : bagItems.length === 0 ? (
            <div className="cart-state cart-state--empty">
              <EmptyBagArt /><h2>Your bag is taking a quiet moment</h2>
              <p>Find a chocolate for yourself or someone you love.</p>
              <Link className="cart-button" href="/#shop">Back to the shop</Link>
            </div>
          ) : (
            <>
              {(actionError || bagActionError) && <p className="cart-action-error" role="alert">{actionError || bagActionError}</p>}
              <ul className="cart-list__items">
                {bagItems.map((item) => {
                  const unavailable = item.unavailable;
                  const stock = typeof item.stock === "number" ? item.stock : null;
                  const saving = savingProductIds.has(item.id);
                  return (
                    <li className={`cart-line ${unavailable ? "cart-line--unavailable" : ""}`} key={item.id}>
                      {unavailable ? <span className="cart-line__image cart-line__placeholder" aria-hidden="true">{item.name[0]}</span> : (
                        <Link href={`/${item.id}`} className="cart-line__image" aria-label={`View ${item.name}`}>
                          {item.image_url ? <Image src={item.image_url} alt={item.name} width={80} height={100} unoptimized /> : <ProductChocolateArt />}
                        </Link>
                      )}
                      <div className="cart-line__details">
                        <p className="cart-line__category">{item.Category?.name || "CACAO selection"}</p>
                        <h3>{unavailable ? item.name : <Link href={`/${item.id}`}>{item.name}</Link>}</h3>
                        <p className="cart-line__unit">{unavailable ? "Remove this item from your bag." : `$${Number(item.price).toFixed(2)} each`}</p>
                        {!unavailable && stock !== null && stock > 0 && stock <= 5 && <p className="cart-stock">Only {stock} left</p>}
                        <button className="cart-line__save" type="button" disabled={unavailable || saving} onClick={() => void saveForLater(item)}>Save for later</button>
                      </div>
                      <div className="cart-line__actions">
                        {!unavailable && <div className="cart-quantity" aria-label={`Quantity for ${item.name}`}>
                          <button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={item.quantity <= 1 || removingProductIds.has(item.id)} onClick={() => updateBagItemQuantity(item.id, item.quantity - 1)}><MinusIcon size={20} /></button>
                          <strong>{item.quantity}</strong>
                          <button type="button" aria-label={`Increase quantity of ${item.name}`} disabled={removingProductIds.has(item.id) || item.in_stock === false || (stock !== null && item.quantity >= stock)} onClick={() => updateBagItemQuantity(item.id, item.quantity + 1)}><PlusIcon size={20} /></button>
                        </div>}
                        {saving && <span className="cart-saving" role="status">Saving...</span>}
                        <strong className="cart-line__price">${(Number(item.price) * Number(item.quantity || 0)).toFixed(2)}</strong>
                        <button className="cart-line__remove" type="button" aria-label={`Remove ${item.name} from bag`} disabled={removingProductIds.has(item.id) || saving} onClick={() => void handleRemove(item)}><Trash2Icon size={20} /><span>Remove</span></button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
        {isSignedIn && !bagLoading && bagItems.length > 0 && summary}
      </section>
      <footer className="storefront__footer cart-footer">
        {isSignedIn && !bagLoading && bagItems.length > 0 && <Link className="cart-button cart-mobile-checkout" href="/Checkout"><span><strong>Total ${orderTotal.toFixed(2)}</strong><small>Subtotal ${subtotal.toFixed(2)} · Estimated tax ${estimatedTax.toFixed(2)}</small></span><span>Checkout <ArrowRightIcon size={18} /></span></Link>}
      </footer>
      {undoItem && <UndoToast message={`${undoItem.product.name} removed from your bag.`} onUndo={() => void handleUndo()} onDismiss={() => setUndoItem(null)} />}
    </main>
  );
}
