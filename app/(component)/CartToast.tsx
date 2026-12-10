"use client";

import { useEffect } from "react";
import Link from "next/link";

type Props = {
  productName: string | null;
  onDismiss: () => void;
};

export default function CartToast({ productName, onDismiss }: Props) {
  useEffect(() => {
    if (!productName) return;
    const timer = setTimeout(onDismiss, 3000);
    return () => clearTimeout(timer);
  }, [productName, onDismiss]);

  if (!productName) return null;

  return (
    <div className="cart-toast" role="status" aria-live="polite">
      <span className="cart-toast__text">
        <strong>{productName}</strong> added to your cart
      </span>
      <Link className="cart-toast__link" href="/cartPage">
        View cart
      </Link>
    </div>
  );
}
