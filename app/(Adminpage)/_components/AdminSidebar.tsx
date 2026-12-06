"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Users", href: "/admin/users", icon: "♙" },
  { label: "Delivery Checkout", href: "/delivery-checkout", icon: "▰" },
  { label: "Deliveries", href: "/admin/delivery", icon: "▰" },
  { label: "Products", href: "/admin/dashboard", icon: "▣" },
  { label: "Settings", href: "/admin/settings", icon: "☷" },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="admin-side">
      <Link href="/" className="admin-side__brand">
        <span className="admin-side__mark" aria-hidden="true">▦</span>
        <span className="admin-side__brand-copy">
          <strong>Chocolate<br />Store</strong>
          <small>Admin</small>
        </span>
      </Link>

      <nav className="admin-side__nav" aria-label="Admin navigation">
        {navigation.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`admin-side__link${active ? " is-active" : ""}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="admin-side__account">
        <span className="admin-side__avatar">A</span>
        <strong>Store admin</strong>
      </div>
    </aside>
  );
}
