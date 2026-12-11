"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Authantication from "@/app/(component)/Auth/page";
import { useStorefront } from "@/app/(component)/StorefrontContext";
import {
  HeartIcon,
  MailIcon,
  SearchIcon,
  ShoppingBagIcon,
} from "@/app/(component)/Icons";
export default function Header() {
  const pathname = usePathname()
  const router = useRouter();
  const { bagCount, favoriteCount, openBag, searchQuery, setSearchQuery } = useStorefront();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pathname !== "/") {
      const q = searchQuery.trim();
      router.push(q ? `/?search=${encodeURIComponent(q)}#shop` : "/#shop");
    } else {
      const shopEl = document.getElementById("shop");
      shopEl?.scrollIntoView({ behavior: "smooth" });
    }
    setSearchOpen(false);
  };

  return (
    <header className="storefront__header">
      <div className="storefront__header-inner">
        <Link className="storefront__brand" href="/">
          <span>
            <strong>CACAO</strong>
            <small>CHOCOLATE HOUSE</small>
          </span>
        </Link>

        <nav className="storefront__nav" aria-label="Store navigation">
          <button
            type="button"
            className="storefront__icon-btn"
            aria-label={searchOpen ? "Close search" : "Search chocolates"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <SearchIcon size={22} />
          </button>

          <Link
            href="/favorite"
            className="storefront__icon-btn storefront__favorite"
            aria-label="View wishlist"
            title="Wishlist"
          >
            <HeartIcon size={22} />
            {favoriteCount > 0 && (
              <span className="storefront__cart-badge" aria-hidden="true">
                {favoriteCount > 99 ? "99+" : favoriteCount}
              </span>
            )}
          </Link>

          <Authantication />

          <button
            type="button"
            className="storefront__icon-btn storefront__cart"
            aria-label={`Open shopping bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            onClick={openBag}
          >
            <ShoppingBagIcon size={22} />
            {bagCount > 0 && (
              <span className="storefront__cart-badge" aria-hidden="true">
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            )}
          </button>
          <Link
            href="/contectUS"
            className="storefront__icon-btn"
            aria-label="Contact us"
            title="Contact us"
          >
            <MailIcon size={22} />
          </Link>
        </nav>
      </div>

      {searchOpen && (
        <div className="storefront__search-bar">
          <form
            className="storefront__search-form"
            role="search"
            onSubmit={handleSearchSubmit}
          >
            <label htmlFor="header-search-input" className="sr-only">
              Search chocolates
            </label>
            <SearchIcon size={22} className="storefront__search-icon" />
            <input
              id="header-search-input"
              type="search"
              placeholder="Search bars, truffles, cacao..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="storefront__search-clear"
                onClick={() => setSearchQuery("")}
              >
                Clear
              </button>
            )}
            <button type="submit" className="storefront__search-submit">
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
