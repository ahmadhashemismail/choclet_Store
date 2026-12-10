import Link from "next/link";
import type { ReactNode } from "react";
import Icon from "./Icon";

type AdminPageHeaderProps = {
  back?: { href: string; label: string };
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
};

export default function AdminPageHeader({
  back,
  eyebrow,
  title,
  description,
  actions,
  meta,
}: AdminPageHeaderProps) {
  return (
    <header className="adm-page-head">
      {back && (
        <Link className="adm-back" href={back.href}>
          <Icon name="arrow-left" size={15} />
          {back.label}
        </Link>
      )}

      <div className="adm-page-head__row">
        <div className="adm-page-head__main">
          {eyebrow && <p className="adm-eyebrow">{eyebrow}</p>}
          <h1 className="adm-page-head__title">{title}</h1>
          {description && <p className="adm-page-head__desc">{description}</p>}
          {meta && <div className="adm-page-head__meta">{meta}</div>}
        </div>

        {actions && <div className="adm-page-head__actions">{actions}</div>}
      </div>
    </header>
  );
}
