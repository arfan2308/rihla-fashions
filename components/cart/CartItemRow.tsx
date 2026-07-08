"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import QuantityAdjuster from "./QuantityAdjuster";
import type { CartItem } from "@/features/cart/CartContext";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);
}

interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (itemId: string, qty: number) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
}

export default function CartItemRow({ item, onUpdateQty, onRemove }: CartItemRowProps) {
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  const displayPrice = item.salePrice != null && item.salePrice < item.price ? item.salePrice : item.price;
  const lineTotal = displayPrice * item.quantity;

  const attrs = Object.entries(item.attributes ?? {})
    .map(([k, v]) => `${k}: ${v}`)
    .join(" · ");

  async function handleQty(qty: number) {
    setUpdating(true);
    try { await onUpdateQty(item.id, qty); } finally { setUpdating(false); }
  }

  async function handleRemove() {
    setRemoving(true);
    try { await onRemove(item.id); } finally { setRemoving(false); }
  }

  return (
    <div className="flex gap-4 py-4 border-b border-border last:border-0">
      {/* Image */}
      <Link href={`/product/${item.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-xs">No image</div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <Link href={`/product/${item.slug}`} className="text-sm font-medium text-foreground hover:underline line-clamp-2">
          {item.name}
        </Link>
        {attrs && <p className="text-xs text-muted-foreground">{attrs}</p>}
        <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <QuantityAdjuster
            value={item.quantity}
            onChange={handleQty}
            disabled={updating || removing}
          />
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-foreground">{formatPrice(lineTotal)}</span>
            {item.quantity > 1 && (
              <span className="text-xs text-muted-foreground">{formatPrice(displayPrice)} each</span>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={handleRemove}
              disabled={removing}
              aria-label="Remove item"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
