"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types/product";
import FavoriteButton from "@/app/(component)/favoriteIcon/page";
import AddToCartloading from "@/app/(component)/loading/addTocardloading/page";
import { CheckIcon, PlusIcon } from "@/app/(component)/Icons";

type ProductWithOptionalStock = Product & {
  in_stock?: boolean;
  stock?: number | null;
};

type Props = {
  product: ProductWithOptionalStock;
  categoryName?: string;
  isFavorite: boolean;
  onToggleFavorite: (product: Product, nextFavorite: boolean) => void;
  onAddToCart: (product: Product) => Promise<boolean | void> | boolean | void;
  isAdding?: boolean;
  priority?: boolean;
};

export default function ProductCard({
  product,
  categoryName,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  isAdding = false,
  priority = false,
}: Props) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSoldOut =
    product.in_stock === false ||
    (typeof product.stock === "number" && product.stock <= 0) ||
    (typeof product.quantity === "number" && product.quantity <= 0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleAddClick() {
    if (isSoldOut || isAdding) return;
    const result = await onAddToCart(product);
    if (result === false) return;
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setJustAdded(false);
    }, 1800);
  }

  return (
    <article
      className={`product-cart ${isSoldOut ? "product-cart--sold-out" : ""}`}
    >
      <div className="product-cart__media">
        <div className="product-cart__image">
          {product.image_url ? (
            <Image
              className="product-cart__photo"
              src={product.image_url}
              alt={product.name}
              width={400}
              height={500}
              loading={priority ? "eager" : "lazy"}
              unoptimized
            />
          ) : (
            <span className="product-cart__placeholder" aria-label={`Image unavailable for ${product.name}`}>
              {product.name.trim().charAt(0).toUpperCase() || "C"}
            </span>
          )}
        </div>

        {isSoldOut && <span className="product-cart__badge">Sold out</span>}

        <span className="favorite-product__remove">
          <FavoriteButton
            favorite={isFavorite}
            onToggle={(next) => onToggleFavorite(product, next)}
          />
        </span>
      </div>

      <div className="product-cart__details">
        <p className="product-cart__category">
          {categoryName || product.Category?.name || "Handcrafted chocolate"}
        </p>

        <h4 className="product-cart__title-wrap">
          <Link className="product-cart__name" href={`/${product.id}`}>
            {product.name}
          </Link>
        </h4>

        <div className="product-cart__purchase">
          <p className="product-cart__price">
            ${Number(product.price).toFixed(2)}
          </p>

          <button
            className={`product-cart__cart-button ${justAdded ? "is-added" : ""}`}
            type="button"
            disabled={isSoldOut || isAdding}
            aria-label={
              isSoldOut
                ? `${product.name} is sold out`
                : justAdded
                  ? `${product.name} added to bag`
                  : `Add ${product.name} to bag`
            }
            title={isSoldOut ? "Sold out" : "Add to bag"}
            onClick={() => void handleAddClick()}
          >
            {isAdding ? (
              <AddToCartloading />
            ) : justAdded ? (
              <CheckIcon size={22} />
            ) : (
              <PlusIcon size={22} />
            )}
          </button>
        </div>

        {justAdded && (
          <p className="product-cart__added-note" role="status">
            Added to bag
          </p>
        )}
      </div>
    </article>
  );
}
