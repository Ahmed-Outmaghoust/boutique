"use client";

import { useCart } from "@/components/cart-provider";
import { useWishlist } from "@/components/wishlist-provider";

export function CartCounter() {
  const { count } = useCart();
  if (!count) return null;

  return (
    <span className="absolute -right-1 top-0 flex h-3 min-w-3 items-center justify-center rounded-full bg-accent text-[8px] font-bold text-white">
      {count}
    </span>
  );
}

export function WishlistCounter() {
  const { count } = useWishlist();
  if (!count) return null;

  return (
    <span className="absolute -right-1 top-0 flex h-3 min-w-3 items-center justify-center rounded-full bg-accent text-[8px] font-bold text-white">
      {count}
    </span>
  );
}
