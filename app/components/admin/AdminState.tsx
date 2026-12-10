import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

export function AdminSkeleton({
  rows = 5,
  variant = "table",
}: {
  rows?: number;
  variant?: "table" | "list" | "cards";
}) {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className={`adm-skeleton adm-skeleton--${variant}`}
      role="status"
    >
      <span className="sr-only">Loading…</span>
      {Array.from({ length: rows }, (_, index) => (
        <div className="adm-skeleton__row" key={index}>
          <span className="adm-skeleton__thumb" />
          <span className="adm-skeleton__bars">
            <span className="adm-skeleton__bar adm-skeleton__bar--wide" />
            <span className="adm-skeleton__bar" />
          </span>
          <span className="adm-skeleton__chip" />
        </div>
      ))}
    </div>
  );
}

export function AdminEmptyState({
  icon = "box",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="adm-empty">
      <span aria-hidden="true" className="adm-empty__icon">
        <Icon name={icon} size={22} />
      </span>
      <h2 className="adm-empty__title">{title}</h2>
      {description && <p className="adm-empty__text">{description}</p>}
      {action && <div className="adm-empty__action">{action}</div>}
    </div>
  );
}

export function AdminErrorState({
  message,
  onRetry,
  action,
}: {
  message: string;
  onRetry?: () => void;
  action?: ReactNode;
}) {
  return (
    <div className="adm-alert adm-alert--error" role="alert">
      <span aria-hidden="true" className="adm-alert__icon">
        <Icon name="alert" size={19} />
      </span>
      <div className="adm-alert__body">
        <strong>Something went wrong</strong>
        <p>{message}</p>
        {(onRetry || action) && (
          <div className="adm-alert__actions">
            {onRetry && (
              <button className="adm-btn adm-btn--ghost adm-btn--sm" onClick={onRetry} type="button">
                <Icon name="refresh" size={14} />
                Try again
              </button>
            )}
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminStat({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: IconName;
}) {
  return (
    <div className="adm-stat">
      {icon && (
        <span aria-hidden="true" className="adm-stat__icon">
          <Icon name={icon} size={17} />
        </span>
      )}
      <span className="adm-stat__label">{label}</span>
      <strong className="adm-stat__value">{value}</strong>
      {hint && <span className="adm-stat__hint">{hint}</span>}
    </div>
  );
}
