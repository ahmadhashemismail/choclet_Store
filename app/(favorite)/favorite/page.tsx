"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import Header from "@/app/(component)/Header/page";
import ProductCard from "@/app/(component)/ProductCard";
import { HeartIcon, PlusIcon } from "@/app/(component)/Icons";
import { useStorefront, type StorefrontProduct } from "@/app/(component)/StorefrontContext";
import { addFavoriteProduct, removeFavoriteProduct } from "@/app/fetchers/favorite/fetchFavoriteProduct";
import UndoToast from "@/app/components/UndoToast";
import type { Product } from "@/lib/types/product";

type MissingFavorite = { id: number; name: string; unavailable: true };

function WishlistSkeleton() {
  return <div className="wishlist-grid" aria-label="Loading wishlist" aria-busy="true">{Array.from({ length: 6 }, (_, index) => <div className="wishlist-skeleton" key={index}><span /><i /><i /><i /></div>)}</div>;
}

function MissingFavoriteCard({ item, onRemove }: { item: MissingFavorite; onRemove: () => void }) {
  return (
    <article className="product-cart product-cart--unavailable">
      <div className="product-cart__media">
        <div className="product-cart__image wishlist-missing-image"><span>{item.name[0]}</span></div>
        <button className="wishlist-heart" type="button" aria-label={`Remove ${item.name} from wishlist`} onClick={onRemove}><HeartIcon size={20} filled /></button>
        <span className="product-cart__badge">No longer available</span>
      </div>
      <div className="product-cart__details">
        <p className="product-cart__category">Saved item</p>
        <h4 className="product-cart__title-wrap"><span className="product-cart__name">{item.name}</span></h4>
        <div className="product-cart__purchase"><p className="product-cart__price">No longer available</p><button className="product-cart__cart-button" type="button" disabled aria-label="Product unavailable"><PlusIcon size={22} /></button></div>
      </div>
    </article>
  );
}

export default function FavoritePage() {
  const { isLoaded, isSignedIn } = useAuth();
  const {
    addToBag, favoriteProductIds, setFavoriteLocal, toggleFavorite,
    refreshFavorites, refreshBag, catalogProducts, catalogLoading, catalogError,
    favoritesLoading, favoritesError,
  } = useStorefront();
  const [pageError, setPageError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [addingAll, setAddingAll] = useState(false);
  const [category, setCategory] = useState("All");
  const [undo, setUndo] = useState<{ id: number; name: string } | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (undoTimer.current) clearTimeout(undoTimer.current); }, []);

  const products = useMemo(() => {
    const byId = new Map(catalogProducts.map((product) => [product.id, product]));
    return Array.from(favoriteProductIds, (id) => byId.get(id) ?? ({
      id, name: "No longer available", price: 0, description: "", category_id: null,
      Category: null, image_url: null, quantity: 0, unavailable: true,
    } as StorefrontProduct));
  }, [catalogProducts, favoriteProductIds]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(products.map((product) => product.Category?.name).filter((name): name is string => Boolean(name))))], [products]);
  const filteredProducts = category === "All" ? products : products.filter((product) => product.Category?.name === category);
  const availableProducts = products.filter((product) => !product.unavailable && product.in_stock !== false && !(typeof product.stock === "number" && product.stock <= 0) && !(typeof product.quantity === "number" && product.quantity <= 0));

  async function retry() {
    setPageError(null);
    try { await Promise.all([refreshBag(), refreshFavorites()]); }
    catch (err) { setPageError(err instanceof Error ? err.message : "Could not load your wishlist."); }
  }

  async function removeFavorite(id: number, name: string) {
    setActionError(null);
    const wasSaved = favoriteProductIds.has(id);
    setFavoriteLocal(id, false);
    try {
      await removeFavoriteProduct(id);
      setUndo({ id, name });
      if (undoTimer.current) clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndo(null), 6000);
    } catch (err) {
      setFavoriteLocal(id, wasSaved);
      setActionError(err instanceof Error ? err.message : "Could not remove this favorite. Try again.");
    }
  }

  async function undoRemoval() {
    if (!undo) return;
    const item = undo;
    setUndo(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    try {
      await addFavoriteProduct(item.id);
      setFavoriteLocal(item.id, true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not restore this favorite.");
    }
  }

  async function handleToggle(product: Product, nextFavorite: boolean) {
    if (nextFavorite) {
      try { await toggleFavorite(product.id, true); }
      catch (err) { setActionError(err instanceof Error ? err.message : "Could not save this favorite."); }
    } else {
      await removeFavorite(product.id, product.name);
    }
  }

  async function addOne(product: Product): Promise<boolean> {
    setAddingProductId(product.id);
    setActionError(null);
    try { await addToBag(product); return true; }
    catch (err) { setActionError(err instanceof Error ? err.message : "Could not add this chocolate to your bag."); return false; }
    finally { setAddingProductId(null); }
  }

  async function addAll() {
    setAddingAll(true);
    setActionError(null);
    for (const product of availableProducts) {
      try { await addToBag(product); }
      catch (err) {
        setActionError(err instanceof Error ? err.message : `Could not add ${product.name} to your bag.`);
        break;
      }
    }
    setAddingAll(false);
  }

  const loading = !isLoaded || catalogLoading || favoritesLoading;

  return (
    <main className="storefront favorite-page cacao-wishlist-page">
      <Header />
      <section className="favorite-page__content" aria-labelledby="favorite-title">
        <header className="favorite-page__heading">
          <p className="cacao-eyebrow">A collection of your own</p>
          <h1 id="favorite-title">Your wishlist</h1>
          <p>Saved chocolates, waiting for their moment.</p>
        </header>

        {!isLoaded ? <WishlistSkeleton /> : !isSignedIn ? (
          <div className="favorite-page__empty">
            <span className="favorite-page__empty-icon"><HeartIcon size={26} /></span>
            <h2>Your saved collection awaits</h2>
            <p>Sign in to keep your favorite chocolates close.</p>
            <Link className="cacao-pill-btn cacao-pill-btn--primary" href="/auth">Sign in</Link>
          </div>
        ) : loading ? <WishlistSkeleton /> : (pageError || catalogError || favoritesError) ? (
          <div className="favorite-page__empty" role="alert"><h2>We couldn’t load your wishlist</h2><p>{pageError || catalogError || favoritesError}</p><button className="cacao-pill-btn cacao-pill-btn--primary" type="button" onClick={() => void retry()}>Try again</button></div>
        ) : products.length === 0 ? (
          <div className="favorite-page__empty">
            <svg className="wishlist-empty-art" viewBox="0 0 120 96" aria-hidden="true"><path d="M60 83 19 46C-3 25 27 3 45 20l15 14 15-14c18-17 48 5 26 26L60 83Z" fill="#D9A05B" /><path d="m29 42 16 10 13-16 14 18 18-8" fill="none" stroke="#FFF8EC" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <h2>A little room for something lovely</h2>
            <p>Tap a heart on any chocolate to save it here.</p>
            <Link className="cacao-pill-btn cacao-pill-btn--primary" href="/#shop">Back to the shop</Link>
          </div>
        ) : (
          <>
            <div className="wishlist-toolbar">
              <p className="wishlist-count">{products.length} {products.length === 1 ? "saved chocolate" : "saved chocolates"}</p>
              <div className="wishlist-categories" role="group" aria-label="Filter wishlist by category">
                {categories.map((name) => <button key={name} type="button" className={category === name ? "is-active" : ""} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
              </div>
              <button className="wishlist-add-all" type="button" disabled={!availableProducts.length || addingAll} onClick={() => void addAll()}><PlusIcon size={18} />{addingAll ? "Adding..." : "Add all available to bag"}</button>
            </div>
            {(actionError) && <p className="wishlist-action-error" role="alert">{actionError}</p>}
            <div className="wishlist-grid">
              {filteredProducts.map((product) => product.unavailable ? (
                <MissingFavoriteCard key={product.id} item={{ id: product.id, name: product.name, unavailable: true }} onRemove={() => void removeFavorite(product.id, product.name)} />
              ) : (
                <ProductCard key={product.id} product={product} isFavorite isAdding={addingProductId === product.id || addingAll} onToggleFavorite={(target, next) => void handleToggle(target, next)} onAddToCart={addOne} />
              ))}
            </div>
          </>
        )}
      </section>
      <footer className="storefront__footer">
        <div className="cacao-container storefront__footer-inner">
          <div className="storefront__footer-brand"><strong>CACAO</strong><span>CHOCOLATE HOUSE</span></div>
          <p className="storefront__footer-note">Small-batch chocolate crafted for unhurried moments.</p>
          <div className="storefront__footer-links"><Link href="/#shop">Shop</Link><Link href="/cartPage">Bag</Link></div>
        </div>
      </footer>
      {undo && <UndoToast message={`${undo.name} removed from your wishlist.`} onUndo={() => void undoRemoval()} onDismiss={() => setUndo(null)} />}
    </main>
  );
}
