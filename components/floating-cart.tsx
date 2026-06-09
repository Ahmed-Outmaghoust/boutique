"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart-provider";

export function FloatingCart() {
  const { count } = useCart();

  if (!count) return null;

  return (
    <Link
      href="/panier"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-[0_18px_45px_rgba(0,0,0,0.2)] transition hover:bg-accent"
      aria-label="Ouvrir le panier"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden />
      <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold">
        {count}
      </span>
    </Link>
  );
}
