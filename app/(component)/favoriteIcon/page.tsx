"use client";

import { useState } from "react";
import { HeartIcon } from "@/app/(component)/Icons";

type Anim = "" | "fav-on" | "fav-off";

type Props = {
  favorite: boolean;
  onToggle: (nextFavorite: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export default function FavoriteButton({
  favorite,
  onToggle,
  disabled = false,
  className = "",
}: Props) {
  const [anim, setAnim] = useState<Anim>("");
  const fav = favorite;

  function toggle() {
    const next = !fav;
    setAnim(next ? "fav-on" : "fav-off");
    onToggle(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-pressed={fav}
      aria-label={fav ? "Remove from wishlist" : "Add to wishlist"}
      className={`cacao-fav-btn ${fav ? "is-favorite" : ""} ${anim} ${className}`.trim()}
    >
      <span className="cacao-fav-btn__circle">
        <HeartIcon size={22} filled={fav} />
      </span>
    </button>
  );
}
