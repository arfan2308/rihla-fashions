"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/useAuth";

export const GUEST_CART_KEY = "guestCart";

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  image: string | null;
  sku: string;
  attributes: Record<string, unknown>;
  stockQuantity: number;
}

export interface AddToCartInput {
  productId: string;
  variantId: string;
  quantity?: number;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  image?: string | null;
  sku?: string;
  attributes?: Record<string, unknown>;
  stockQuantity?: number;
}

export interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  loading: boolean;
  add: (input: AddToCartInput) => Promise<void>;
  updateQty: (itemId: string, quantity: number) => Promise<void>;
  remove: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const CartContext = createContext<CartContextValue | null>(null);

// ── Guest localStorage helpers ────────────────────────────────────────────────

function readGuestCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? "[]") as CartItem[];
  } catch { return []; }
}

function writeGuestCart(items: CartItem[]) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function guestItemId(productId: string, variantId: string) {
  return `${productId}_${variantId}`;
}

// ── Auth API helpers ──────────────────────────────────────────────────────────

interface ApiCartItem {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  product: {
    name: string;
    slug: string;
    price: number;
    salePrice: number | null;
    images: { url: string; alt?: string | null }[];
  };
  variant: {
    sku: string;
    attributes: Record<string, unknown>;
    price: number | null;
    salePrice: number | null;
    stockQuantity: number;
  };
}

function normalizeApiItem(raw: ApiCartItem): CartItem {
  const effectivePrice = raw.variant.price ?? raw.product.price;
  const effectiveSale = raw.variant.salePrice ?? raw.product.salePrice;
  return {
    id: raw.id,
    productId: raw.productId,
    variantId: raw.variantId,
    quantity: raw.quantity,
    name: raw.product.name,
    slug: raw.product.slug,
    price: effectivePrice,
    salePrice: effectiveSale,
    image: raw.product.images[0]?.url ?? null,
    sku: raw.variant.sku,
    attributes: raw.variant.attributes as Record<string, unknown>,
    stockQuantity: raw.variant.stockQuantity,
  };
}

// ── Provider ──────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const prevUserId = useRef<string | null>(null);

  const subtotal = items.reduce((sum, i) => {
    const price = i.salePrice != null && i.salePrice < i.price ? i.salePrice : i.price;
    return sum + price * i.quantity;
  }, 0);

  // ── Auth cart fetch ─────────────────────────────────────────────────────────
  const fetchAuthCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cart");
      if (!res.ok) { if (res.status === 401) setItems([]); return; }
      const data = await res.json() as { success: boolean; data: { items: ApiCartItem[] } };
      if (data.success) setItems((data.data.items ?? []).map(normalizeApiItem));
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  // ── Switch between guest / auth on auth state change ───────────────────────
  useEffect(() => {
    if (authLoading) return;
    if (user) {
      if (prevUserId.current !== user.id) {
        prevUserId.current = user.id;
        fetchAuthCart();
      }
    } else {
      prevUserId.current = null;
      setItems(readGuestCart());
    }
  }, [user, authLoading, fetchAuthCart]);

  const refresh = useCallback(async () => {
    if (user) await fetchAuthCart();
    else setItems(readGuestCart());
  }, [user, fetchAuthCart]);

  // ── add ────────────────────────────────────────────────────────────────────
  const add = useCallback(async (input: AddToCartInput) => {
    const { productId, variantId, quantity = 1, name, slug, price, salePrice = null, image = null, sku = "", attributes = {}, stockQuantity = 0 } = input;

    if (user) {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId, quantity }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Failed" })) as { error?: string };
        throw new Error(err.error ?? "Failed to add to cart");
      }
      await fetchAuthCart();
    } else {
      setItems((prev) => {
        const existing = prev.find((i) => i.productId === productId && i.variantId === variantId);
        let next: CartItem[];
        if (existing) {
          next = prev.map((i) =>
            i.id === existing.id ? { ...i, quantity: Math.min(i.quantity + quantity, 99) } : i
          );
        } else {
          const newItem: CartItem = {
            id: guestItemId(productId, variantId),
            productId, variantId, quantity: Math.min(quantity, 99),
            name, slug, price, salePrice, image, sku, attributes, stockQuantity,
          };
          next = [...prev, newItem];
        }
        writeGuestCart(next);
        return next;
      });
    }
  }, [user, fetchAuthCart]);

  // ── updateQty ──────────────────────────────────────────────────────────────
  const updateQty = useCallback(async (itemId: string, quantity: number) => {
    if (user) {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Failed" })) as { error?: string };
        throw new Error(err.error ?? "Failed to update quantity");
      }
      setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
    } else {
      setItems((prev) => {
        const next = prev.map((i) => (i.id === itemId ? { ...i, quantity } : i));
        writeGuestCart(next);
        return next;
      });
    }
  }, [user]);

  // ── remove ─────────────────────────────────────────────────────────────────
  const remove = useCallback(async (itemId: string) => {
    if (user) {
      const res = await fetch(`/api/cart/${itemId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove item");
    }
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      if (!user) writeGuestCart(next);
      return next;
    });
  }, [user]);

  // ── clear ──────────────────────────────────────────────────────────────────
  const clear = useCallback(async () => {
    if (user) {
      await fetch("/api/cart", { method: "DELETE" });
    } else {
      writeGuestCart([]);
    }
    setItems([]);
  }, [user]);

  return (
    <CartContext.Provider value={{ items, count: items.reduce((s, i) => s + i.quantity, 0), subtotal, loading, add, updateQty, remove, clear, refresh }}>
      {children}
    </CartContext.Provider>
  );
}
