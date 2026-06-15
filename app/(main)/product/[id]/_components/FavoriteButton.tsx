// app/products/[id]/_components/FavoriteButton.tsx
"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/actions/user/favorites";
import { cn } from "@/lib/utils";

type Props = {
  productId: string;
  initial?: boolean;
};

export default function FavoriteButton({ productId, initial = false }: Props) {
  const [isFavorited, setIsFavorited] = useState(initial);
  const [pending, setPending] = useState(false);

  async function handleToggle() {
    if (pending) return;

    setPending(true);

    const result = await toggleFavorite(productId);

    if (result.success) {
      setIsFavorited(result.data.isFavorited);
    }

    setPending(false);
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-label={
        isFavorited ? "Удалить из избранного" : "Добавить в избранное"
      }
      className={cn(
        "inline-flex items-center justify-center w-11 h-11 rounded-full border transition",
        "bg-white/80 backdrop-blur border-black/10",
        "hover:opacity-80 disabled:opacity-50 text-black",
      )}
    >
      <Heart
        className={cn("w-5 h-5 transition", isFavorited && "fill-current")}
        strokeWidth={1.5}
      />
    </button>
  );
}
