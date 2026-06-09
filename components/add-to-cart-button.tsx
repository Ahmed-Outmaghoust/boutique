"use client";

import { useState } from "react";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/shop/types";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <Button
      type="button"
      variant="default"
      size="sm"
      disabled={product.stock <= 0}
      className="min-w-32"
      onClick={(event) => {
        event.preventDefault();
        addItem(product);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1200);
      }}
    >
      {added ? "Ajouté" : "Ajouter au panier"}
    </Button>
  );
}
