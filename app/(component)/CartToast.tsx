"use client";

import { useEffect } from "react";
import Link from "next/link";

type Props = {
  productName: string | null;
  onDismiss: () => void;
  onOpenBag?: () => void;
};

export default function CartToast({ productName, onDismiss, onOpenBag }: Props) {
  useEffect(() => {
    if (!productName) return;
    const timer = setTimeout(onDismiss, 3200);
    return () => clearTimeout(timer);
  }, [productName, onDismiss]);

  if (!productName) return null;

  return (
    <div className="cart-toast" role="status" aria-live="polite">
      <span className="cart-toast__text"><strong>{productName}</strong> - Added to bag</span>
      {onOpenBag ? (
        <button type="button" className="cart-toast__link" onClick={() => { onDismiss(); onOpenBag(); }}>View bag</button>
      ) : (
        <Link className="cart-toast__link" href="/cartPage">View bag</Link>
      )}
    </div>
  );
}
