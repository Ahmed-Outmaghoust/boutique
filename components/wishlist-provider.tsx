"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { createClient } from "@/lib/supabase/client";

type WishlistContextValue = {
  items: string[];
  count: number;
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const key = "luxeaccess-wishlist";
const wishlistChangeEvent = "luxeaccess-wishlist-change";

function readWishlist() {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item))
      .filter((item) => item.length > 0);
  } catch {
    return [];
  }
}

function persistWishlist(items: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event(wishlistChangeEvent));
}

function toggleWishlist(items: string[], productId: string) {
  if (items.includes(productId)) {
    return items.filter((item) => item !== productId);
  }

  return [productId, ...items];
}

function uniqueItems(items: string[]) {
  return [...new Set(items.filter(Boolean))];
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const localItems = readWishlist();

      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          if (!cancelled) {
            setItems(localItems);
            setUserId(null);
            setHydrated(true);
          }
          return;
        }

        const { data } = await supabase
          .from("wishlists")
          .select("product_id")
          .eq("user_id", user.id);
        const remoteItems = (data ?? []).map((row) => String(row.product_id));
        const merged = uniqueItems([...remoteItems, ...localItems]);

        if (localItems.length) {
          await supabase.from("wishlists").upsert(
            merged.map((productId) => ({
              user_id: user.id,
              product_id: productId,
            })),
            { onConflict: "user_id,product_id" },
          );
        }

        if (!cancelled) {
          setItems(merged);
          setUserId(user.id);
          persistWishlist(merged);
          setHydrated(true);
        }
      } catch {
        if (!cancelled) {
          setItems(localItems);
          setUserId(null);
          setHydrated(true);
        }
      }
    }

    const timer = window.setTimeout(hydrate, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      if (!userId) setItems(readWishlist());
    };
    window.addEventListener("storage", sync);
    window.addEventListener(wishlistChangeEvent, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(wishlistChangeEvent, sync);
    };
  }, [userId]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(key, JSON.stringify(items));
  }, [hydrated, items]);

  const toggle = useCallback((productId: string) => {
    setItems((current) => {
      const saved = current.includes(productId);
      const next = toggleWishlist(current, productId);

      if (userId) {
        const supabase = createClient();
        if (saved) {
          void supabase
            .from("wishlists")
            .delete()
            .eq("user_id", userId)
            .eq("product_id", productId);
        } else {
          void supabase.from("wishlists").upsert(
            {
              user_id: userId,
              product_id: productId,
            },
            { onConflict: "user_id,product_id" },
          );
        }
      }

      return next;
    });
  }, [userId]);

  const remove = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item !== productId));
    if (userId) {
      const supabase = createClient();
      void supabase
        .from("wishlists")
        .delete()
        .eq("user_id", userId)
        .eq("product_id", productId);
    }
  }, [userId]);

  const clear = useCallback(() => {
    setItems([]);
    if (userId) {
      const supabase = createClient();
      void supabase.from("wishlists").delete().eq("user_id", userId);
    }
  }, [userId]);

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isSaved: (productId: string) => items.includes(productId),
      toggle,
      remove,
      clear,
    }),
    [clear, items, remove, toggle],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setItems(readWishlist());
    const timer = window.setTimeout(sync, 0);
    window.addEventListener("storage", sync);
    window.addEventListener(wishlistChangeEvent, sync);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", sync);
      window.removeEventListener(wishlistChangeEvent, sync);
    };
  }, []);

  const toggle = useCallback((productId: string) => {
    const next = toggleWishlist(readWishlist(), productId);
    setItems(next);
    persistWishlist(next);
  }, []);

  const remove = useCallback((productId: string) => {
    const next = readWishlist().filter((item) => item !== productId);
    setItems(next);
    persistWishlist(next);
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    persistWishlist([]);
  }, []);

  const fallback = useMemo(
    () => ({
      items,
      count: items.length,
      isSaved: (productId: string) => items.includes(productId),
      toggle,
      remove,
      clear,
    }),
    [clear, items, remove, toggle],
  );

  return context ?? fallback;
}
