"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import ClerkNameSync from "./ClerkNameSync";
import { HeartIcon, UserIcon } from "@/app/(component)/Icons";

export default function Authantication() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="storefront-auth" ref={menuRef}>
      <Suspense
        fallback={
          <span
            className="storefront-auth__skeleton"
            role="status"
            aria-label="Loading account"
          />
        }
      >
        <Show when="signed-out">
          <div className="storefront-auth__desktop">
            <Link
              href="/auth"
              className="storefront-auth__button storefront-auth__button--quiet"
            >
              Sign in
            </Link>
            <Link
              href="/auth?mode=signup"
              className="storefront-auth__button storefront-auth__button--primary"
            >
              Create account
            </Link>
          </div>

          <div className="storefront-auth__mobile">
            <button
              type="button"
              className="storefront__icon-btn"
              aria-label="Account menu"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <UserIcon size={22} />
            </button>

            {menuOpen && (
              <div className="storefront-auth__dropdown" role="menu">
                <Link
                  href="/favorite"
                  role="menuitem"
                  className="storefront-auth__dropdown-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <HeartIcon size={22} />
                  <span>Wishlist</span>
                </Link>
                <Link
                  href="/auth"
                  role="menuitem"
                  className="storefront-auth__dropdown-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <UserIcon size={22} />
                  <span>Sign in</span>
                </Link>
                <Link
                  href="/auth?mode=signup"
                  role="menuitem"
                  className="storefront-auth__dropdown-cta"
                  onClick={() => setMenuOpen(false)}
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </Show>

        <Show when="signed-in">
          <ClerkNameSync />
          <div className="storefront-auth__user-wrap">
            <UserButton
              appearance={{
                elements: {
                  userButtonTrigger: "storefront-auth__user-trigger",
                  avatarBox: "storefront-auth__avatar",
                },
              }}
            >
              <UserButton.MenuItems>
                <UserButton.Link
                  label="Wishlist"
                  href="/favorite"
                  labelIcon={<HeartIcon size={16} />}
                />
              </UserButton.MenuItems>
            </UserButton>
          </div>
        </Show>
      </Suspense>
    </div>
  );
}
