import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { AddToWishlistButton } from "@/components/add-to-wishlist-button";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/shop/types";
import { formatPriceMAD } from "@/lib/utils";

export function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <article className="group min-w-0 overflow-hidden rounded-lg bg-card shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
      <div className={`relative overflow-hidden bg-muted ${compact ? "aspect-[4/3]" : "aspect-[4/3]"}`}>
        <Link href={`/produit/${product.slug}`} className="block h-full">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : null}
        </Link>
          {product.featured ? (
            <Badge className="absolute left-3 top-3 border-0 bg-primary text-primary-foreground">
              Bestseller
            </Badge>
          ) : product.stock <= 3 ? (
            <Badge className="absolute left-3 top-3 border-0 bg-danger text-white">
              -15%
            </Badge>
          ) : null}
          <AddToWishlistButton product={product} className="absolute right-3 top-3 h-8 w-8" />
      </div>
      <div className="p-4 text-center">
        <Link href={`/produit/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] font-display text-lg font-bold leading-tight text-primary">
            {product.name}
          </h3>
          <p className="mt-1 truncate text-[11px] text-slate-500">
            {product.material || product.categoryName}
          </p>
        </Link>
        <p className="mt-2 text-sm font-bold text-primary">
          {formatPriceMAD(product.price)}
        </p>
        <div className="mt-4 [&>button]:h-9 [&>button]:w-full [&>button]:rounded-none [&>button]:bg-primary [&>button]:text-[11px]">
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
}
