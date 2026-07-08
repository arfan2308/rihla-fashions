"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/common/EmptyState";
import { useWishlist } from "@/features/wishlist/useWishlist";
import { cn } from "@/lib/utils";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);
}

export default function WishlistGrid() {
  const { items, remove, moveToCart, loading } = useWishlist();
  const [movingId, setMovingId] = useState<string | null>(null);
  const [errorMap, setErrorMap] = useState<Record<string, string>>({});

  async function handleMoveToCart(productId: string) {
    setMovingId(productId);
    setErrorMap((prev) => { const next = { ...prev }; delete next[productId]; return next; });
    try {
      await moveToCart(productId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to move to cart";
      setErrorMap((prev) => ({ ...prev, [productId]: msg }));
    } finally {
      setMovingId(null);
    }
  }

  if (!loading && items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Save your favourite items and come back to them anytime."
        action={{ label: "Shop Now", href: "/" }}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {items.map((item) => {
        const p = item.product;
        const image = p.images[0];
        const hasDiscount = p.salePrice != null && p.salePrice < p.price;
        const displayPrice = hasDiscount ? p.salePrice! : p.price;
        const isMoving = movingId === p.id;
        const errMsg = errorMap[p.id];

        return (
          <div
            key={item.id}
            className="group relative flex flex-col rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Image */}
            <Link href={`/product/${p.slug}`} className="relative block aspect-[3/4] bg-muted overflow-hidden">
              {image ? (
                <Image
                  src={image.url}
                  alt={image.alt ?? p.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground text-sm">No image</div>
              )}
              {hasDiscount && (
                <span className="absolute top-2 left-2 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-medium text-destructive-foreground">
                  SALE
                </span>
              )}
            </Link>

            {/* Info */}
            <div className="flex flex-col gap-2 p-3">
              <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium text-foreground hover:underline">
                {p.name}
              </Link>

              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-semibold text-foreground">{formatPrice(displayPrice)}</span>
                {hasDiscount && (
                  <span className="text-xs text-muted-foreground line-through">{formatPrice(p.price)}</span>
                )}
              </div>

              {errMsg && <p className="text-xs text-destructive">{errMsg}</p>}

              <div className={cn("flex gap-2 mt-1")}>
                <Button
                  size="sm"
                  className="flex-1 gap-1.5 text-xs h-8"
                  onClick={() => handleMoveToCart(p.id)}
                  disabled={isMoving}
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  {isMoving ? "Moving…" : "Move to Cart"}
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  aria-label="Remove from wishlist"
                  onClick={() => remove(p.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
