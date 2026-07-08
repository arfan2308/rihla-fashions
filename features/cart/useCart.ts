"use client";

import { useContext } from "react";
import { CartContext, type CartContextValue } from "./CartContext";

const NOOP_ASYNC = async () => {};

const DEFAULT: CartContextValue = {
  items: [],
  count: 0,
  subtotal: 0,
  loading: false,
  add: NOOP_ASYNC,
  updateQty: NOOP_ASYNC,
  remove: NOOP_ASYNC,
  clear: NOOP_ASYNC,
  refresh: NOOP_ASYNC,
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  return ctx ?? DEFAULT;
}
