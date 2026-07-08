"use client";

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";

export interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  status: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  category?: { id: string; name: string; slug: string } | null;
  images: { id: string; url: string; alt?: string | null; isPrimary?: boolean }[];
  variants: { id: string; sku: string; stockQuantity: number }[];
}

export interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
  product: WishlistProduct;
}

export interface WishlistContextValue {
  items: WishlistItem[];
  ids: Set<string>;
  count: number;
  loading: boolean;
  toggle: (productId: string) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  moveToCart: (productId: string, variantId?: string) => Promise<void>;
  refresh: () => Promise<void>;
}

export const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialised, setInitialised] = useState(false);

  const ids = new Set(items.map((i) => i.productId));

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/wishlist");
      if (res.status === 401) { setItems([]); return; }
      if (!res.ok) return;
      const data = await res.json() as { success: boolean; data: WishlistItem[] };
      if (data.success) setItems(data.data);
    } catch {
      // silent — user may be offline or logged out
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialised) {
      setInitialised(true);
      refresh();
    }
  }, [initialised, refresh]);

  const toggle = useCallback(async (productId: string) => {
    if (ids.has(productId)) {
      // optimistic remove
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      try {
        const res = await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
        if (!res.ok) await refresh(); // rollback on failure
      } catch {
        await refresh();
      }
    } else {
      // optimistic add (placeholder — real item fetched on refresh)
      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        if (res.ok || res.status === 409) {
          await refresh();
        }
      } catch {
        // silent
      }
    }
  }, [ids, refresh]);

  const remove = useCallback(async (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
    try {
      const res = await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      if (!res.ok) await refresh();
    } catch {
      await refresh();
    }
  }, [refresh]);

  const moveToCart = useCallback(async (productId: string, variantId?: string) => {
    const res = await fetch(`/api/wishlist/${productId}/move-to-cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed to move to cart" })) as { error?: string };
      throw new Error(err.error ?? "Failed to move to cart");
    }
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  return (
    <WishlistContext.Provider value={{ items, ids, count: items.length, loading, toggle, remove, moveToCart, refresh }}>
      {children}
    </WishlistContext.Provider>
  );
}
