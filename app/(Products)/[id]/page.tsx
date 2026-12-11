"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  getProductById,
  getProductsByCategory,
} from "../../fetchers/product/fetchgetproduct";
import type { Product } from "@/lib/types/product";
import Header from "@/app/(component)/Header/page";
import FavoriteButton from "@/app/(component)/favoriteIcon/page";
import ProductCard from "@/app/(component)/ProductCard";
import ProductChocolateArt from "@/app/(component)/ProductChocolateArt/page";
import ChoclateLoading from "@/app/(component)/loading/choclateLoading/page";
import { useStorefront } from "@/app/(component)/StorefrontContext";
import {
  CheckIcon,
  ChevronRightIcon,
  MinusIcon,
  PlusIcon,
} from "@/app/(component)/Icons";



export function ProductDetailsContent() {
  const { isSignedIn } = useAuth();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addToBag, favoriteProductIds, toggleFavorite } = useStorefront();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [relatedError, setRelatedError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addingRelatedId, setAddingRelatedId] = useState<number | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<Product | string | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const mainAddBtnRef = useRef<HTMLButtonElement>(null);

  const productId = Number(id);
  const invalidId = !Number.isInteger(productId) || productId <= 0;

  const ACCORDIONS = [
  {
    id: "ingredients",
    title: "Ingredients",
    body: product?.description || "[Placeholder ingredients: Crafted with premium cocoa, sugar, and natural flavors. Replace with product-specific ingredient list.]",
  },
  {
    id: "allergens",
    title: "Allergens",
    body: "[Placeholder allergens: Crafted in a kitchen that handles tree nuts, dairy, and soy. Replace with product-specific allergen notice.]",
  },
  {
    id: "delivery",
    title: "Delivery",
    body: "[Placeholder delivery info: Prepared fresh and packed with temperature-conscious cushioning. Local delivery timing is confirmed at checkout.]",
  },
];
  useEffect(() => {
    if (invalidId) return;

    let cancelled = false;
    getProductById(productId)
      .then((result) => {
        if (!cancelled) setProduct(result);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });

    return () => {
      cancelled = true;
    };
  }, [invalidId, productId]);

  useEffect(() => {
    if (!product?.category_id) return;

    let cancelled = false;
    getProductsByCategory(product.category_id, product.id)
      .then((items) => {
        if (!cancelled) {
          setRelatedError(null);
          setRelatedProducts(items);
        }
      })
      .catch((relatedLoadError: unknown) => {
        if (!cancelled) {
          setRelatedError(
            relatedLoadError instanceof Error
              ? relatedLoadError.message
              : "Failed to load related chocolates.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    const target = mainAddBtnRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [product]);

  if (invalidId) {
    return (
      <main className="storefront product-detail">
        <Header />
        <div className="cacao-container product-detail__status">
          <p className="storefront__error" role="alert">
            Invalid product id.
          </p>
          <Link className="cacao-pill-btn cacao-pill-btn--primary" href="/">
            Back to the chocolate shop
          </Link>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="storefront product-detail">
        <Header />
        <div className="cacao-container product-detail__status">
          <p className="storefront__error" role="alert">
            {error}
          </p>
          <Link className="cacao-pill-btn cacao-pill-btn--primary" href="/">
            Back to the chocolate shop
          </Link>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="storefront product-detail">
        <Header />
        <ChoclateLoading />
      </main>
    );
  }

  async function handleAddToCart() {
    if (!product) return;
    setAdding(true);
    setCartError(null);
    setAdded(false);
    try {
      await addToBag(product, quantity);
      setAdded(true);
    } catch (addError) {
      setCartError(
        addError instanceof Error
          ? addError.message
          : "Failed to add product to bag.",
      );
    } finally {
      setAdding(false);
    }
  }

  async function handleToggleFavorite(nextFavorite: boolean) {
    if (!product) return;
    if (!isSignedIn) {
      router.replace("/auth");
      return;
    }

    setFavoriteError(null);
    try {
      await toggleFavorite(product.id, nextFavorite);
    } catch {
      setFavoriteError(
        "We couldn't update your wishlist. Please try again or contact support.",
      );
    }
  }

  async function handleAddRelated(related: Product): Promise<boolean> {
    setAddingRelatedId(related.id);
    try {
      await addToBag(related, 1);
      return true;
    } catch (err) {
      setCartError(
        err instanceof Error ? err.message : "Failed to add product to bag.",
      );
      return false;
    } finally {
      setAddingRelatedId(null);
    }
  }

  async function handleToggleRelatedFavorite(
    related: Product,
    nextFavorite: boolean,
  ) {
    if (!isSignedIn) {
      router.replace("/auth");
      return;
    }

    try {
      await toggleFavorite(related.id, nextFavorite);
    } catch {
      setFavoriteError(
        "We couldn't update your wishlist. Please try again or contact support.",
      );
    }
  }

  return (
    <main className="storefront product-detail">
      <Header />

      <div className="cacao-container">
        <nav className="product-detail__breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Shop</Link>
          {product.Category?.name && (
            <>
              <span aria-hidden="true">/</span>
              <Link href="/#shop">{product.Category.name}</Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <section className="product-detail__content">
          {/* Image Column with overlaid Heart button */}
          <div className="product-detail__visual">
            {product.image_url ? (
              <Image
                className="product-detail__image"
                src={product.image_url}
                alt={product.name}
                width={760}
                height={950}
                priority
                unoptimized
              />
            ) : (
              <ProductChocolateArt />
            )}

            <div className="product-detail__visual-heart">
              <FavoriteButton
                favorite={
                  isSignedIn === true && favoriteProductIds.has(product.id)
                }
                onToggle={(next) => void handleToggleFavorite(next)}
              />
            </div>
          </div>

          {/* Info Column (Sticky on Desktop) */}
          <div className="product-detail__info">
            <span className="product-detail__category">
              {product.Category?.name
               || "Handcrafted chocolate"}
            </span>

            <h1>{product.name}</h1>

            <p className="product-detail__price">
              ${Number(product.price).toFixed(2)}
            </p>

            {product.description && (
              <p className="product-detail__description">
                {product.description}
              </p>
            )}

            <div className="product-detail__purchase">
              <div className="product-detail__quantity" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => {
                    setAdded(false);
                    setQuantity((current) => Math.max(1, current - 1));
                  }}
                >
                  <MinusIcon size={22} />
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => {
                    setAdded(false);
                    setQuantity((current) => current + 1);
                  }}
                >
                  <PlusIcon size={22} />
                </button>
              </div>

              <button
                ref={mainAddBtnRef}
                type="button"
                className="product-detail__add-button"
                disabled={adding}
                onClick={() => void handleAddToCart()}
              >
                {adding ? (
                  "Adding..."
                ) : added ? (
                  <>
                    <CheckIcon size={22} />
                    <span>Added to bag</span>
                  </>
                ) : (
                  "Add to bag"
                )}
              </button>
            </div>

            {cartError && (
              <p className="product-detail__cart-error" role="alert">
                {cartError}
              </p>
            )}
            {favoriteError && (
              <p className="product-detail__cart-error" role="alert">
                {favoriteError}
              </p>
            )}

            {/* Accordions: Ingredients, Allergens, Delivery */}
            <div className="product-detail__accordions">
              {ACCORDIONS.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div
                    className={`product-detail__accordion ${isOpen ? "is-open" : ""}`}
                    key={item.id}
                  >
                    <button
                      type="button"
                      className="product-detail__accordion-trigger"
                      aria-expanded={isOpen}
                      aria-controls={`panel-${item.id}`}
                      onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                    >
                      <span>{item.title}</span>
                      <ChevronRightIcon size={22} />
                    </button>
                    {isOpen && (
                      <div
                        id={`panel-${item.id}`}
                        className="product-detail__accordion-panel"
                      >
                        <p>{item.body}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* You may also like */}
        {product.category_id !== null && product.category_id > 0 && (
          <section
            className="related-products"
            aria-labelledby="related-products-title"
          >
            <header className="related-products__heading">
              <span>Explore the collection</span>
              <h2 id="related-products-title">You may also like</h2>
            </header>

            {relatedError && product.category_id ? (
              <p className="related-products__message" role="alert">
                {relatedError}
              </p>
            ) : (product.category_id ? relatedProducts : []).length === 0 ? (
              <p className="related-products__message">
                There are no other products in this category yet.
              </p>
            ) : (
              <div className="cacao-grid-4">
                {(product.category_id ? relatedProducts : []).map(
                  (relatedProduct) => (
                    <ProductCard
                      key={relatedProduct.id}
                      product={relatedProduct}
                      categoryName={product.Category?.name}
                      isFavorite={
                        isSignedIn === true &&
                        favoriteProductIds.has(relatedProduct.id)
                      }
                      isAdding={addingRelatedId === relatedProduct.id}
                      onAddToCart={handleAddRelated}
                      onToggleFavorite={handleToggleRelatedFavorite}
                    />
                  ),
                )}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Sticky Bottom Add-to-Bag Bar when main CTA scrolls out of view */}
      {showStickyBar && (
        <div
          className="product-detail__sticky-bar"
          role="region"
          aria-label="Quick add to bag"
        >
          <div className="product-detail__sticky-meta">
            <strong>{product.name}</strong>
            <span>${Number(product.price).toFixed(2)}</span>
          </div>
          <button
            type="button"
            className="cacao-pill-btn cacao-pill-btn--primary product-detail__sticky-btn"
            disabled={adding}
            onClick={() => void handleAddToCart()}
          >
            {adding ? "Adding..." : added ? "Added to bag" : "Add to bag"}
          </button>
        </div>
      )}
    </main>
  );
}

export default function ProductDetails() {
  return (
    <Suspense
      fallback={
        <main className="storefront product-detail">
          <ChoclateLoading />
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
