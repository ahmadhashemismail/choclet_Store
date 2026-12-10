"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Header from "@/app/(component)/Header/page";
import { GetCartProduct } from "@/app/fetchers/cart/fetchGetFromCard";
import { getProduct } from "@/app/fetchers/product/fetchgetproduct";
import { AddDeliverycheckout } from "@/app/fetchers/Supabase/checkout_user/fetchDelivery";
import type { checkout } from "@/lib/types/checkout";
import type { Product } from "@/lib/types/product";
import DelevaryLoader from "@/app/(component)/delevaryloader/page";
import { getOrderTotals } from "@/lib/pricing";

type CartRow = { product_id: number; quantity: number };

export default function DeliveryCheckoutPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();
  const [cartItems, setCartItems] = useState<Product[]>([]);
  const [userName, setUserName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price) * Number(item.quantity || 0),
    0,
  );
  const { estimatedTax, orderTotal } = getOrderTotals(subtotal);

  useEffect(() => {
    let cancelled = false;

    if (!isLoaded) return;
    if (!isSignedIn) {
      router.replace("/auth");
      return;
    }

    async function loadCart() {
      try {
        const rows: CartRow[] = await GetCartProduct();
        const inventory = await getProduct();
        const productsById = new Map(inventory.map((product) => [product.id, product]));
        const products = rows.flatMap(({ product_id, quantity }) => {
          const product = productsById.get(product_id);
          return product ? [{ ...product, quantity }] : [];
        });

        if (!cancelled) setCartItems(products);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load your cart.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadCart();
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const deliveryDetails: Pick<checkout, "user_Name" | "phone_Number"> = {
      user_Name: userName,
      phone_Number: Number(phoneNumber),
    };

    try {
      await AddDeliverycheckout(deliveryDetails);
      setSubmitted(true);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Failed to save delivery details.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="storefront cart-page checkout-page">
      <Header />
      <section className="cart-content checkout-content" aria-label="Delivery checkout">
        <div className="cart-main">
          <Link className="cart-line__link" href="/cartPage">
            Back to cart
          </Link>
          <h1>Delivery details</h1>

          {loading ? (
            <DelevaryLoader />
          ) : error && cartItems.length === 0 ? (
            <p className="cart-message cart-message--error" role="alert">
              {error}
            </p>
          ) : cartItems.length === 0 ? (
            <div className="cart-empty">
              <h3>Your box is still empty</h3>
              <Link className="cart-button" href="/cartPage">
                Back to cart
              </Link>
            </div>
          ) : (
            <form
              className="delivery-checkout__form"
              id="delivery-checkout-form"
              onSubmit={handleSubmit}
            >
              <label className="delivery-checkout__field">
                <span>User name</span>
                <input
                  autoComplete="name"
                  onChange={(event) => setUserName(event.target.value)}
                  required
                  value={userName}
                />
              </label>

              <label className="delivery-checkout__field">
                <span>Phone number</span>
                <input
                  autoComplete="tel"
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  required
                  type="tel"
                  value={phoneNumber}
                />
              </label>

              {error && (
                <p className="cart-message cart-message--error" role="alert">
                  {error}
                </p>
              )}
              {submitted && (
                <p className="delivery-checkout__success" role="status">
                  Delivery details saved. Thank you!{" "}
                  <Link className="cart-line__link" href="/">
                    Back to the shop
                  </Link>
                </p>
              )}
            </form>
          )}
        </div>

        {!loading && cartItems.length > 0 && (
          <aside className="cart-summary cart-summary--open" aria-label="Order total">
            <h2>Checkout Order</h2>
            <div className="cart-summary__row">
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>
            <div className="cart-summary__row">
              <span>Estimated tax</span>
              <strong>${estimatedTax.toFixed(2)}</strong>
            </div>
            <div className="cart-summary__rule" />
            <div className="cart-summary__total">
              <span>Total</span>
              <strong>${orderTotal.toFixed(2)}</strong>
            </div>
            <p className="cart-summary__note">Estimated tax is calculated at 8% and may vary at checkout.</p>
            <button
              className="cart-button delivery-checkout__submit"
              disabled={saving || submitted}
              form="delivery-checkout-form"
              type="submit"
            >
              {saving ? "Saving..." : submitted ? "Saved" : "Save delivery"}
            </button>
          </aside>
        )}
      </section>
    </main>
  );
}
