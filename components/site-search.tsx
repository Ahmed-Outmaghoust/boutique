"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/shop/types";
import { formatPriceMAD } from "@/lib/utils";

type SearchProduct = Pick<
  Product,
  "id" | "slug" | "name" | "categoryName" | "material" | "price" | "imageUrl"
>;

export function SiteSearch({ products }: { products: SearchProduct[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const results = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return products.slice(0, 4);

    return products
      .filter((product) =>
        [
          product.name,
          product.categoryName,
          product.material,
          formatPriceMAD(product.price),
        ]
          .join(" ")
          .toLowerCase()
          .includes(value),
      )
      .slice(0, 5);
  }, [products, query]);

  return (
    <div ref={rootRef} className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Ouvrir la recherche"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Search className="h-4 w-4" aria-hidden />
      </Button>

      {open ? (
        <div className="absolute right-0 top-12 z-50 w-[min(88vw,390px)] rounded-md border border-border bg-card p-3 shadow-[0_22px_55px_rgba(15,23,42,0.16)]">
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted px-3">
            <Search className="h-4 w-4 text-slate-500" aria-hidden />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une montre, bague, collier..."
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {query ? (
              <button
                type="button"
                className="rounded-full p-1 text-slate-400 hover:bg-card hover:text-primary"
                aria-label="Effacer la recherche"
                onClick={() => setQuery("")}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>

          <div className="mt-3 max-h-[360px] overflow-y-auto">
            {results.length ? (
              <div className="grid gap-2">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    href={`/produit/${product.slug}`}
                    className="grid grid-cols-[54px_1fr_auto] items-center gap-3 rounded-md p-2 transition hover:bg-muted"
                    onClick={() => setOpen(false)}
                  >
                    <div className="relative h-14 w-14 overflow-hidden rounded bg-muted">
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        fill
                        sizes="54px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-bold leading-tight">
                        {product.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {product.categoryName} · {product.material}
                      </p>
                    </div>
                    <p className="text-xs font-bold text-primary">
                      {formatPriceMAD(product.price)}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="rounded-md bg-muted p-4 text-center text-sm text-slate-500">
                Aucun produit trouvé.
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
