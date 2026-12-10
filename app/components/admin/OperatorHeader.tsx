import Link from "next/link";
import Icon from "./Icon";

type OperatorSection = "queue" | "accepted";

const links: { href: string; label: string; section: OperatorSection }[] = [
  { href: "/delivery-checkout", label: "Queue", section: "queue" },
  {
    href: "/delivery-checkout/accepted",
    label: "Accepted",
    section: "accepted",
  },
];

export default function OperatorHeader({
  isAdmin = false,
  current,
}: {
  isAdmin?: boolean;
  current?: OperatorSection;
}) {
  return (
    <header className="adm-operator">
      <div className="adm-operator__inner">
        <Link aria-label="CACAO home" className="adm-operator__brand" href="/">
          <span aria-hidden="true" className="adm-brand__mark">
            C
          </span>
          <span className="adm-brand__copy">
            <strong>CACAO</strong>
            <small>Delivery desk</small>
          </span>
        </Link>

        <nav aria-label="Delivery navigation" className="adm-operator__links">
          {links.map((link) => {
            const active = link.section === current;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`adm-operator__link${active ? " is-active" : ""}`}
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link className="adm-operator__link" href="/admin">
              Admin
            </Link>
          )}
          <Link className="adm-operator__store" href="/">
            <Icon name="external" size={14} />
            Storefront
          </Link>
        </nav>
      </div>
    </header>
  );
}
