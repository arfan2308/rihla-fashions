"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/features/auth/useAuth";
import { useCart } from "./useCart";
import { GUEST_CART_KEY } from "./CartContext";

export function useCartMerge() {
  const { user, isLoading } = useAuth();
  const { refresh } = useCart();
  const mergedForUser = useRef<string | null>(null);

  useEffect(() => {
    if (isLoading || !user) return;
    if (mergedForUser.current === user.id) return;

    const guestRaw = localStorage.getItem(GUEST_CART_KEY);
    if (!guestRaw) { mergedForUser.current = user.id; return; }

    let guestItems: { productId: string; variantId: string; quantity: number }[];
    try {
      guestItems = JSON.parse(guestRaw);
    } catch { localStorage.removeItem(GUEST_CART_KEY); mergedForUser.current = user.id; return; }

    if (!guestItems.length) { localStorage.removeItem(GUEST_CART_KEY); mergedForUser.current = user.id; return; }

    mergedForUser.current = user.id;

    fetch("/api/cart/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: guestItems }),
    })
      .then((r) => r.ok ? r.json() : null)
      .then(() => {
        localStorage.removeItem(GUEST_CART_KEY);
        refresh();
      })
      .catch(() => { /* silent — guest items stay, will retry next reload */ });
  }, [user, isLoading, refresh]);
}
