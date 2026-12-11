import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

function LucideBase({
  size = 22,
  children,
  fill = "none",
  ...props
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ShoppingBagIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </LucideBase>
  );
}

export function HeartIcon({
  filled = false,
  ...props
}: IconProps & { filled?: boolean }) {
  return (
    <LucideBase
      fill={filled ? "currentColor" : "none"}
      {...props}
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </LucideBase>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </LucideBase>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </LucideBase>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </LucideBase>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M5 12h14" />
    </LucideBase>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="m15 18-6-6 6-6" />
    </LucideBase>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="m9 18 6-6-6-6" />
    </LucideBase>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </LucideBase>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M12 5v14" />
      <path d="m19 12-7 7-7-7" />
    </LucideBase>
  );
}

export function Trash2Icon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </LucideBase>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="M20 6 9 17l-5-5" />
    </LucideBase>
  );
}

export function XIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <path d="m18 6-12 12" />
      <path d="m6 6 12 12" />
    </LucideBase>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <LucideBase {...props}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </LucideBase>
  );
}
