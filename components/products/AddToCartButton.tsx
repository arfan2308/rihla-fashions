"use client";

import { Button } from "@/components/ui/button";
import { ShoppingBag, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddToCartButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  outOfStock?: boolean;
  noVariantSelected?: boolean;
  className?: string;
}

export default function AddToCartButton({
  onClick,
  loading = false,
  disabled = false,
  outOfStock = false,
  noVariantSelected = false,
  className,
}: AddToCartButtonProps) {
  if (outOfStock) {
    return (
      <Button variant="outline" disabled className={cn("w-full", className)}>
        Out of Stock
      </Button>
    );
  }

  const isDisabled = disabled || loading || noVariantSelected;
  const label = noVariantSelected ? "Select a variant" : loading ? "Adding…" : "Add to Cart";

  return (
    <Button
      onClick={onClick}
      disabled={isDisabled}
      className={cn("w-full gap-2", className)}
    >
      {loading
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : <ShoppingBag className="h-4 w-4" />}
      {label}
    </Button>
  );
}
