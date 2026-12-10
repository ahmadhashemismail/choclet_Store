"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { GetCategory } from "@/app/fetchers/category/fetchgetcategory";
import { getProduct } from "@/app/fetchers/product/fetchgetproduct";
import type { Product } from "@/lib/types/product";
import type { Category } from "@/lib/types/category";
import Header from "@/app/(component)/Header/page";
import ProductCard from "@/app/(component)/ProductCard";
import ProductGridSkeleton from "@/app/(component)/ProductGridSkeleton/page";
import ProductChocolateArt from "@/app/(component)/ProductChocolateArt/page";
import Mainpageloading from "@/app/(component)/loading/loadingMainpage/page";
import { useStorefront } from "@/app/(component)/StorefrontContext";
import {
  ArrowDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@/app/(component)/Icons";

type ProductGroup = {
  key: string;
  name: string;
  items: Product[];
};

function StorefrontContent() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToBag, searchQuery, setSearchQuery, favoriteProductIds, toggleFavorite } = useStorefront();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [activeCategoryKey, setActiveCategoryKey] = useState<string>("all");
  const [activeSlide, setActiveSlide] = useState(0);

  const carouselTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paramSearch = searchParams.get("search");
    if (paramSearch !== null) {
      setSearchQuery(paramSearch);
    }
  }, [searchParams, setSearchQuery]);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const result = await getProduct();
        if (!cancelled) setProducts(Array.isArray(result) ? result : []);
      } catch (fetchError) {
        if (!cancelled) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Failed to load products.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchProducts();
    GetCategory()
      .then((result) => {
        if (!cancelled) setCategories(Array.isArray(result) ? result : []);
      })
      .catch(() => {
        // Categories are optional; products still render with a default group name.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAddToCart(product: Product): Promise<boolean> {
    setAddingProductId(product.id);
    setError(null);
    try {
      await addToBag(product, 1);
      return true;
    } catch (addError) {
      setError(
        addError instanceof Error
          ? addError.message
          : "Failed to add product to bag.",
      );
      return false;
    } finally {
      setAddingProductId(null);
    }
  }

  async function handleToggleFavorite(product: Product, nextFavorite: boolean) {
    if (!isSignedIn) {
      router.replace("/auth");
      return;
    }

    try {
      await toggleFavorite(product.id, nextFavorite);
    } catch {
      setError(
        "We couldn't update your wishlist. Please try again or contact support.",
      );
    }
  }

  const categoryNameById = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((cat) => map.set(cat.id, cat.name));
    return map;
  }, [categories]);

  const allGroups = useMemo(() => {
    return products.reduce<ProductGroup[]>((result, product) => {
      const categoryId = product.category_id;
      const key = categoryId == null ? "uncategorized" : String(categoryId);
      const name =
        (categoryId != null ? categoryNameById.get(categoryId) : undefined) ??
        (categoryId == null ? "House Favorites" : "Chocolate");
      let group = result.find((item) => item.key === key);

      if (!group) {
        group = { key, name, items: [] };
        result.push(group);
      }

      group.items.push(product);
      return result;
    }, []);
  }, [products, categoryNameById]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return products;
    return products.filter((product) => {
      const catName =
        product.category_id != null
          ? categoryNameById.get(product.category_id) || ""
          : "";
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        (product.description || "").toLowerCase().includes(normalizedQuery) ||
        catName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [products, normalizedQuery, categoryNameById]);

  const visibleGroups = useMemo(() => {
    const grouped = filteredProducts.reduce<ProductGroup[]>((result, product) => {
      const categoryId = product.category_id;
      const key = categoryId == null ? "uncategorized" : String(categoryId);
      const name =
        (categoryId != null ? categoryNameById.get(categoryId) : undefined) ??
        (categoryId == null ? "House Favorites" : "Chocolate");
      let group = result.find((item) => item.key === key);

      if (!group) {
        group = { key, name, items: [] };
        result.push(group);
      }

      group.items.push(product);
      return result;
    }, []);

    if (activeCategoryKey === "all") return grouped;
    return grouped.filter((group) => group.key === activeCategoryKey);
  }, [filteredProducts, activeCategoryKey, categoryNameById]);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);

  const scrollToSlide = (index: number) => {
    const track = carouselTrackRef.current;
    if (!track || allGroups.length === 0) return;
    const bounded = Math.max(0, Math.min(index, allGroups.length - 1));
    const slideEl = track.children[bounded] as HTMLElement | undefined;
    if (slideEl) {
      slideEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
    setActiveSlide(bounded);
  };

  const handleCarouselScroll = () => {
    const track = carouselTrackRef.current;
    if (!track || allGroups.length === 0) return;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDist = Infinity;

    Array.from(track.children).forEach((child, index) => {
      const el = child as HTMLElement;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(trackCenter - elCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIndex = index;
      }
    });

    setActiveSlide(closestIndex);
  };

  const selectCategory = (key: string) => {
    setActiveCategoryKey(key);
    const shopEl = document.getElementById("shop");
    shopEl?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="storefront" id="top">
      <Header />

      {loading ? (
        <div className="storefront__loading-shell">
          <Mainpageloading />
        </div>
      ) : (
        <>
          {/* Compact Espresso Hero */}
          <section className="cacao-hero" id="favorites">
            <div className="cacao-container cacao-hero__inner">
              <p className="cacao-eyebrow cacao-eyebrow--dark">
                Small batch · Thoughtfully made
              </p>
              <h1>Find your favorite.</h1>
              <p className="cacao-hero__subtitle">
                Single-origin bars, silky truffles, and seasonal assortments
                crafted daily at CACAO Chocolate House.
              </p>
              <a className="cacao-pill-btn cacao-pill-btn--gold" href="#shop">
                <span>Shop chocolates</span>
                <ArrowDownIcon size={22} />
              </a>
            </div>

            {/* Scroll-snap Category Carousel directly below hero copy */}
            {allGroups.length === 0 ? (
              <p className="cacao-hero__empty">
                Our chocolate collection is coming soon.
              </p>
            ) : (
              <div
                className="cacao-carousel"
                role="region"
                aria-label="Chocolate category carousel"
              >
                <div
                  className="cacao-carousel__track"
                  ref={carouselTrackRef}
                  onScroll={handleCarouselScroll}
                >
                  {allGroups.map((group) => {
                    const featuredProduct = group.items[0];
                    return (
                      <a
                        key={group.key}
                        href={`#category-${group.key}`}
                        className="cacao-carousel__card"
                        onClick={(event) => {
                          event.preventDefault();
                          selectCategory(group.key);
                        }}
                      >
                        <span className="cacao-carousel__image">
                          {featuredProduct?.image_url ? (
                            <Image
                              src={featuredProduct.image_url}
                              alt={group.name}
                              width={420}
                              height={525}
                              unoptimized
                            />
                          ) : (
                            <ProductChocolateArt />
                          )}
                        </span>
                        <span className="cacao-carousel__meta">
                          <span className="cacao-carousel__name">
                            {group.name}
                          </span>
                          <span className="cacao-carousel__count">
                            {group.items.length}{" "}
                            {group.items.length === 1 ? "item" : "items"}
                          </span>
                        </span>
                      </a>
                    );
                  })}
                </div>

                {allGroups.length > 1 && (
                  <div className="cacao-carousel__controls">
                    <button
                      type="button"
                      className="cacao-carousel__arrow"
                      aria-label="Previous category"
                      disabled={activeSlide === 0}
                      onClick={() => scrollToSlide(activeSlide - 1)}
                    >
                      <ChevronLeftIcon size={22} />
                    </button>

                    <div
                      className="cacao-carousel__dots"
                      role="tablist"
                      aria-label="Carousel pagination"
                    >
                      {allGroups.map((group, index) => (
                        <button
                          key={group.key}
                          type="button"
                          role="tab"
                          aria-selected={activeSlide === index}
                          aria-label={`Show ${group.name}`}
                          className={`cacao-carousel__dot ${
                            activeSlide === index ? "is-active" : ""
                          }`}
                          onClick={() => scrollToSlide(index)}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      className="cacao-carousel__arrow"
                      aria-label="Next category"
                      disabled={activeSlide >= allGroups.length - 1}
                      onClick={() => scrollToSlide(activeSlide + 1)}
                    >
                      <ChevronRightIcon size={22} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Featured Products (Cream Section) */}
          {featuredProducts.length > 0 && (
            <section
              className="cacao-section cacao-section--cream"
              aria-labelledby="featured-heading"
            >
              <div className="cacao-container">
                <header className="cacao-section__header">
                  <div>
                    <p className="cacao-eyebrow cacao-eyebrow--light">
                      Fresh from the tempering table
                    </p>
                    <h2 id="featured-heading">Featured chocolates</h2>
                  </div>
                  <a href="#shop" className="cacao-text-link">
                    Browse all
                  </a>
                </header>

                <div className="cacao-grid-4">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={`featured-${product.id}`}
                      product={product}
                      categoryName={
                        product.category_id != null
                          ? categoryNameById.get(product.category_id)
                          : undefined
                      }
                      isFavorite={
                        isSignedIn === true &&
                        favoriteProductIds.has(product.id)
                      }
                      isAdding={addingProductId === product.id}
                      onAddToCart={handleAddToCart}
                      onToggleFavorite={handleToggleFavorite}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Brand Story (Placeholder Copy) */}
          <section
            className="cacao-section cacao-section--cocoa"
            aria-labelledby="story-heading"
          >
            <div className="cacao-container cacao-story">
              <div className="cacao-story__copy">
                <p className="cacao-eyebrow cacao-eyebrow--dark">
                  Our craft · Placeholder copy
                </p>
                <h2 id="story-heading">
                  Slow-roasted beans, tempered with patience.
                </h2>
                <p>
                  [Placeholder brand story: Replace this paragraph with your
                  real kitchen story, cacao sourcing notes, and roasting
                  philosophy.]
                </p>
              </div>
              <div className="cacao-story__card">
                <p className="cacao-eyebrow cacao-eyebrow--dark">
                  Kitchen note · Placeholder
                </p>
                <p>
                  [Placeholder detail: Mention your small-batch tempering
                  method, packaging care, or seasonal tasting philosophy here.]
                </p>
              </div>
            </div>
          </section>

          {/* Gift Section (Placeholder Copy) */}
          <section
            className="cacao-section cacao-section--cream cacao-gift-band"
            aria-labelledby="gift-heading"
          >
            <div className="cacao-container cacao-gift">
              <div>
                <p className="cacao-eyebrow cacao-eyebrow--light">
                  Gifting · Placeholder copy
                </p>
                <h2 id="gift-heading">Wrapped to arrive ready to share.</h2>
                <p>
                  [Placeholder gifting copy: Describe your ribboned gift boxes,
                  handwritten note cards, or custom assortments.]
                </p>
              </div>
              <a className="cacao-pill-btn cacao-pill-btn--primary" href="#shop">
                Explore giftable chocolates
              </a>
            </div>
          </section>
        </>
      )}

      {/* Store Section */}
      <section className="storefront__shop" id="shop">
        <div className="cacao-container">
          <div className="storefront__section-heading">
            <p className="cacao-eyebrow cacao-eyebrow--light">
              The full collection
            </p>
            <h2>Our store</h2>
            {normalizedQuery && (
              <div className="storefront__search-status">
                <span>
                  Showing results for &ldquo;{searchQuery.trim()}&rdquo;
                </span>
                <button type="button" onClick={() => setSearchQuery("")}>
                  Clear search
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sticky category chips */}
        {!loading && allGroups.length > 0 && (
          <div className="storefront__chips-wrap">
            <div
              className="storefront__chips"
              role="tablist"
              aria-label="Filter by chocolate category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategoryKey === "all"}
                className={`storefront__chip ${
                  activeCategoryKey === "all" ? "is-active" : ""
                }`}
                onClick={() => setActiveCategoryKey("all")}
              >
                All ({products.length})
              </button>
              {allGroups.map((group) => (
                <button
                  key={group.key}
                  type="button"
                  role="tab"
                  aria-selected={activeCategoryKey === group.key}
                  className={`storefront__chip ${
                    activeCategoryKey === group.key ? "is-active" : ""
                  }`}
                  onClick={() => setActiveCategoryKey(group.key)}
                >
                  {group.name} ({group.items.length})
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="cacao-container">
          {error && (
            <p className="storefront__error" role="alert">
              {error}
            </p>
          )}

          {loading ? (
            <ProductGridSkeleton />
          ) : visibleGroups.length === 0 ? (
            <div className="storefront__empty-filter">
              <p className="storefront__message">
                {normalizedQuery
                  ? "No chocolates match your search right now."
                  : "No chocolates to show just yet."}
              </p>
              {(normalizedQuery || activeCategoryKey !== "all") && (
                <button
                  type="button"
                  className="cacao-pill-btn cacao-pill-btn--primary"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategoryKey("all");
                  }}
                >
                  Show all chocolates
                </button>
              )}
            </div>
          ) : (
            <div className="storefront__groups">
              {visibleGroups.map((group) => {
                const isFocusedCategory = activeCategoryKey === group.key;
                return (
                  <section
                    className="storefront__product-group"
                    id={`category-${group.key}`}
                    key={group.key}
                  >
                    <header className="storefront__group-header">
                      <div className="storefront__group-meta">
                        <h3 className="storefront__group-title">
                          {group.name}
                        </h3>
                        <span className="storefront__group-count">
                          {group.items.length}{" "}
                          {group.items.length === 1 ? "item" : "items"}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="storefront__view-all"
                        onClick={() =>
                          setActiveCategoryKey(
                            isFocusedCategory ? "all" : group.key,
                          )
                        }
                      >
                        {isFocusedCategory ? "Show all categories" : "View all"}
                      </button>
                    </header>

                    <div
                      className={`storefront__products ${
                        isFocusedCategory ? "storefront__products--grid" : ""
                      }`}
                    >
                      {group.items.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          categoryName={group.name}
                          isFavorite={
                            isSignedIn === true &&
                            favoriteProductIds.has(product.id)
                          }
                          isAdding={addingProductId === product.id}
                          onAddToCart={handleAddToCart}
                          onToggleFavorite={handleToggleFavorite}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <footer className="storefront__footer">
        <div className="cacao-container storefront__footer-inner">
          <div className="storefront__footer-brand">
            <strong>CACAO</strong>
            <span>CHOCOLATE HOUSE</span>
          </div>
          <p className="storefront__footer-note">
            Small-batch chocolate crafted for unhurried moments.
          </p>
          <div className="storefront__footer-links">
            <Link href="/#shop">Shop</Link>
            <Link href="/favorite">Wishlist</Link>
            <Link href="/cartPage">Bag</Link>
            <a href="#top">Back to top</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense
      fallback={
        <main className="storefront">
          <Mainpageloading />
        </main>
      }
    >
      <StorefrontContent />
    </Suspense>
  );
}
