"use client";

import { useContext } from "react";
import { WishlistContext, type WishlistContextValue } from "./WishlistContext";

const NOOP_ASYNC = async () => {};

const DEFAULT: WishlistContextValue = {
  items: [],
  ids: new Set(),
  count: 0,
  loading: false,
  toggle: NOOP_ASYNC,
  remove: NOOP_ASYNC,
  moveToCart: NOOP_ASYNC,
  refresh: NOOP_ASYNC,
};

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  return ctx ?? DEFAULT;
}
