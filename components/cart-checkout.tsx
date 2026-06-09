"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { useMemo } from "react";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/shop/types";
import { luxeImages } from "@/lib/shop/luxe-assets";
import { formatPriceMAD } from "@/lib/utils";

export function CartCheckout({
  products,
  error,
}: {
  products: Product[];
  userEmail: string;
  error?: string;
}) {
  const { items, updateItem } = useCart();
  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId);
          if (!product) return null;
          return {
            product,
            quantity: item.quantity,
            total: item.quantity * product.price,
          };
        })
        .filter((line): line is NonNullable<typeof line> => Boolean(line)),
    [items, products],
  );
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);

  if (!lines.length) {
    return (
      <div className="surface mx-auto mt-10 max-w-xl p-8 text-center">
        {error ? <p className="mb-4 rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
        <h2 className="section-title">Panier vide</h2>
        <p className="mt-3 text-sm text-slate-500">
          Ajoutez des pièces LuxeAccess à votre sélection.
        </p>
        <Button asChild className="mt-7">
          <Link href="/catalogue">Découvrir la collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          {lines.map((line) => (
            <div key={line.product.id} className="surface grid min-w-0 gap-5 p-4 sm:grid-cols-[120px_1fr] md:grid-cols-[120px_minmax(0,1fr)_auto]">
              <div className="relative h-32 overflow-hidden rounded-md bg-muted">
                <Image src={line.product.imageUrl} alt={line.product.name} fill sizes="120px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold text-primary">{line.product.name}</h2>
                <p className="mt-1 text-xs text-slate-500">Ref. {line.product.sku || line.product.slug}</p>
                <p className="mt-3 text-sm text-slate-600">
                  {[line.product.material, line.product.color].filter(Boolean).join(" / ") || line.product.categoryName}
                </p>
                <div className="mt-4 grid h-9 w-28 grid-cols-3 rounded-md border border-border text-sm">
                  <button type="button" onClick={() => updateItem(line.product.id, line.quantity - 1)}>-</button>
                  <span className="flex items-center justify-center">{line.quantity}</span>
                  <button type="button" onClick={() => updateItem(line.product.id, Math.min(line.quantity + 1, line.product.stock))}>+</button>
                </div>
              </div>
              <div className="flex items-start justify-between gap-5 sm:col-span-2 md:col-span-1 md:block md:text-right">
                <button type="button" onClick={() => updateItem(line.product.id, 0)} aria-label="Retirer">
                  <X className="h-4 w-4 text-slate-400" aria-hidden />
                </button>
                <p className="mt-10 text-sm font-bold text-primary md:mt-12">
                  {formatPriceMAD(line.total)}
                </p>
              </div>
            </div>
          ))}
        </div>
        <aside className="surface h-fit p-6">
          <h2 className="font-display text-2xl font-bold">Résumé</h2>
          <div className="mt-5 space-y-3 border-b border-border pb-5 text-sm text-slate-600">
            <div className="flex justify-between"><span>Sous-total</span><span>{formatPriceMAD(subtotal)}</span></div>
            <div className="flex justify-between"><span>Livraison</span><span>Calculée à l&apos;étape suivante</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>Incluses</span></div>
          </div>
          <div className="mt-5 flex justify-between font-bold">
            <span>Total</span>
            <span>{formatPriceMAD(subtotal)}</span>
          </div>
          <Button asChild className="mt-6 w-full">
            <Link href="/checkout">Procéder au paiement</Link>
          </Button>
        </aside>
      </div>

      <section className="mt-16">
        <h2 className="mb-7 text-center font-display text-3xl font-bold">Vous aimerez aussi</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Bracelet Doré", luxeImages.ringGold],
            ["Lunettes Riviera", luxeImages.sunglasses],
            ["Sac Élégance", luxeImages.bag],
          ].map(([title, image]) => (
            <Link key={title} href="/catalogue" className="group rounded-lg bg-card p-3 shadow-[0_12px_26px_rgba(15,23,42,0.05)]">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
                <Image src={image} alt={title} fill sizes="30vw" className="object-cover transition group-hover:scale-105" />
              </div>
              <p className="mt-3 text-center text-sm font-bold">{title}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
