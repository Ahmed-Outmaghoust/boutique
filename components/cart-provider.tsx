"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import type { CartItem, Product } from "@/lib/shop/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  addItem: (product: Product, quantity?: number) => void;
  updateItem: (productId: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const key = "accessoires-cart";
const cartChangeEvent = "accessoires-cart-change";

function readCart() {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => {
        if (
          typeof item === "object" &&
          item !== null &&
          "productId" in item &&
          "quantity" in item
        ) {
          return {
            productId: String(item.productId),
            quantity: Math.max(1, Number(item.quantity)),
          };
        }
        return null;
      })
      .filter((item): item is CartItem => Boolean(item));
  } catch {
    return [];
  }
}

function persistCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event(cartChangeEvent));
}

function addToCart(items: CartItem[], product: Product, quantity: number) {
  const existing = items.find((item) => item.productId === product.id);
  if (existing) {
    return items.map((item) =>
      item.productId === product.id
        ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
        : item,
    );
  }
  return [...items, { productId: product.id, quantity: Math.min(quantity, product.stock) }];
}

function updateCart(items: CartItem[], productId: string, quantity: number) {
  if (quantity <= 0) {
    return items.filter((item) => item.productId !== productId);
  }
  return items.map((item) =>
    item.productId === productId ? { ...item, quantity } : item,
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setItems(readCart());
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sync = () => setItems(readCart());
    window.addEventListener("storage", sync);
    window.addEventListener(cartChangeEvent, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(cartChangeEvent, sync);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(key, JSON.stringify(items));
  }, [hydrated, items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((current) => addToCart(current, product, quantity));
  }, []);

  const updateItem = useCallback((productId: string, quantity: number) => {
    setItems((current) => updateCart(current, productId, quantity));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      addItem,
      updateItem,
      clear,
    }),
    [addItem, clear, items, updateItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(readCart());
    const timer = window.setTimeout(sync, 0);
    window.addEventListener("storage", sync);
    window.addEventListener(cartChangeEvent, sync);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener(cartChangeEvent, sync);
    };
  }, []);

  const addItem = useCallback((product: Product, quantity = 1) => {
    const next = addToCart(readCart(), product, quantity);
    setItems(next);
    persistCart(next);
  }, []);

  const updateItem = useCallback((productId: string, quantity: number) => {
    const next = updateCart(readCart(), productId, quantity);
    setItems(next);
    persistCart(next);
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    persistCart([]);
  }, []);

  const fallback = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      addItem,
      updateItem,
      clear,
    }),
    [addItem, clear, items, updateItem],
  );

  return context ?? fallback;
}
