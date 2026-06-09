"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist-provider";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

export function AddToWishlistButton({
  product,
  mode = "icon",
  className,
}: {
  product: Product;
  mode?: "icon" | "text";
  className?: string;
}) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.id);

  if (mode === "icon") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(
          "rounded-full bg-white/90 text-primary shadow hover:bg-primary hover:text-white",
          className,
        )}
        aria-label={saved ? "Retirer de la wishlist" : "Ajouter à la wishlist"}
        aria-pressed={saved}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          toggle(product.id);
        }}
      >
        <Heart
          className={cn("h-4 w-4", saved && "fill-current")}
          aria-hidden
        />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant={saved ? "secondary" : "outline"}
      className={className}
      aria-pressed={saved}
      onClick={() => toggle(product.id)}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-current")} aria-hidden />
      {saved ? "Dans la wishlist" : "Ajouter à la wishlist"}
    </Button>
  );
}
