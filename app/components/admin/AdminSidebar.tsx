"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "./Icon";

type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  isActive: (pathname: string) => boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Shop",
    items: [
      {
        label: "Catalog",
        href: "/admin",
        icon: "package",
        isActive: (pathname) =>
          pathname === "/admin" ||
          pathname === "/admin/dashboard" ||
          pathname === "/createProduct" ||
          pathname === "/createCategory" ||
          pathname.endsWith("/updateProduct"),
      },
      {
        label: "Users",
        href: "/admin/users",
        icon: "users",
        isActive: (pathname) => pathname.startsWith("/admin/users"),
      },
    ],
  },
  {
    label: "Fulfilment",
    items: [
      {
        label: "Delivery queue",
        href: "/delivery-checkout",
        icon: "clipboard",
        isActive: (pathname) =>
          pathname === "/delivery-checkout" ||
          pathname.startsWith("/delivery-checkout/customers"),
      },
      {
        label: "Accepted deliveries",
        href: "/delivery-checkout/accepted",
        icon: "check-circle",
        isActive: (pathname) => pathname.startsWith("/delivery-checkout/accepted"),
      },
      {
        label: "Delivery records",
        href: "/admin/delivery",
        icon: "truck",
        isActive: (pathname) => pathname.startsWith("/admin/delivery"),
      },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

function activeItem(pathname: string) {
  return ALL_ITEMS.find((item) => item.isActive(pathname));
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const current = activeItem(pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function focusableElements() {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;
      const elements = focusableElements();
      if (!elements.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  const nav = (variant: "desktop" | "drawer") => (
    <nav
      aria-label="Admin navigation"
      className={`adm-nav adm-nav--${variant}`}
      id={variant === "drawer" ? "admin-navigation" : undefined}
    >
      {NAV_GROUPS.map((group) => (
        <div className="adm-nav__group" key={group.label}>
          <p className="adm-nav__label">{group.label}</p>
          <div className="adm-nav__items">
            {group.items.map((item) => {
              const active = item.isActive(pathname);
              return (
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`adm-nav__link${active ? " is-active" : ""}`}
                  href={item.href}
                  key={item.href}
                  onClick={() => setOpen(false)}
                >
                  <span className="adm-nav__icon">
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span className="adm-nav__text">{item.label}</span>
                  <Icon className="adm-nav__chevron" name="chevron-right" size={15} />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const account = (
    <div className="adm-account">
      <span aria-hidden="true" className="adm-account__avatar">
        C
      </span>
      <span className="adm-account__copy">
        <strong>Store admin</strong>
        <small>CACAO Chocolate House</small>
      </span>
    </div>
  );

  const storeLink = (
    <Link className="adm-store-link" href="/" onClick={() => setOpen(false)}>
      <Icon name="external" size={15} />
      View storefront
    </Link>
  );

  return (
    <>
      <aside className="adm-side">
        <div className="adm-topbar">
          <Link aria-label="CACAO admin home" className="adm-brand adm-brand--compact" href="/admin">
            <span aria-hidden="true" className="adm-brand__mark">
              C
            </span>
            <span className="adm-brand__copy">
              <strong>CACAO</strong>
              <small>Admin</small>
            </span>
          </Link>

          <span className="adm-topbar__title">{current?.label ?? "Admin"}</span>

          <button
            aria-controls={open ? "admin-navigation" : undefined}
            aria-expanded={open}
            aria-label="Open admin menu"
            className="adm-menu"
            onClick={() => setOpen(true)}
            type="button"
          >
            <Icon name="menu" size={21} />
          </button>
        </div>

        <div className="adm-side__head">
          <Link aria-label="CACAO admin home" className="adm-brand" href="/admin">
            <span aria-hidden="true" className="adm-brand__mark">
              C
            </span>
            <span className="adm-brand__copy">
              <strong>CACAO</strong>
              <small>Chocolate House · Admin</small>
            </span>
          </Link>
        </div>

        {nav("desktop")}

        <div className="adm-side__foot">
          {storeLink}
          {account}
        </div>
      </aside>

      {open && (
        <div className="adm-drawer">
          <button
            aria-label="Close admin menu"
            className="adm-drawer__scrim"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            type="button"
          />
          <div
            aria-labelledby="admin-drawer-title"
            aria-modal="true"
            className="adm-drawer__panel"
            ref={panelRef}
            role="dialog"
          >
            <div className="adm-drawer__head">
              <span className="adm-brand__copy" id="admin-drawer-title">
                <strong>CACAO</strong>
                <small>Chocolate House · Admin</small>
              </span>
              <button
                aria-label="Close admin menu"
                className="adm-drawer__close"
                onClick={() => setOpen(false)}
                ref={closeRef}
                type="button"
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            {nav("drawer")}
            <div className="adm-drawer__foot">
              {storeLink}
              {account}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
