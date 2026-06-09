"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist-provider";
import type { Product } from "@/lib/shop/types";
import { formatPriceMAD } from "@/lib/utils";

export function WishlistContent({ products }: { products: Product[] }) {
  const { items, remove, clear } = useWishlist();
  const savedProducts = items
    .map((productId) => products.find((product) => product.id === productId))
    .filter((product): product is Product => Boolean(product));

  if (!savedProducts.length) {
    return (
      <section className="surface p-8 text-center">
        <h2 className="font-display text-3xl font-bold text-primary">
          Votre wishlist est vide
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
          Ajoutez des bijoux, montres ou accessoires depuis le catalogue pour les
          retrouver ici.
        </p>
        <Button asChild className="mt-6">
          <Link href="/catalogue">Découvrir la collection</Link>
        </Button>
      </section>
    );
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {savedProducts.length} article{savedProducts.length > 1 ? "s" : ""}
        </p>
        <button
          type="button"
          className="text-xs font-bold uppercase tracking-[0.16em] text-danger"
          onClick={clear}
        >
          Vider la liste
        </button>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {savedProducts.map((product) => (
          <article
            key={product.id}
            className="relative rounded-lg bg-card p-3 shadow-[0_12px_26px_rgba(15,23,42,0.05)]"
          >
            <button
              type="button"
              className="absolute right-5 top-5 z-10 rounded-full bg-white p-1.5 shadow"
              aria-label="Retirer de la wishlist"
              onClick={() => remove(product.id)}
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
            <Link href={`/produit/${product.slug}`} className="block">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={700}
                  height={525}
                  sizes="(min-width: 768px) 28vw, 100vw"
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  unoptimized
                />
                <span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-[10px] font-bold">
                  {product.stock <= 3 ? "Dernier article" : "En stock"}
                </span>
              </div>
              <div className="p-3 text-center">
                <h3 className="font-display text-xl font-bold">
                  {product.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {product.material || product.categoryName}
                </p>
                <p className="mt-2 font-bold">{formatPriceMAD(product.price)}</p>
              </div>
            </Link>
            <div className="px-3 pb-3 [&>button]:w-full [&>button]:rounded-none">
              <AddToCartButton product={product} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
