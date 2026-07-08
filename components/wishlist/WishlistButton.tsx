"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/features/wishlist/useWishlist";
import { useAuth } from "@/features/auth/useAuth";

interface WishlistButtonProps {
  productId: string;
  className?: string;
  size?: "sm" | "md";
}

export default function WishlistButton({ productId, className, size = "md" }: WishlistButtonProps) {
  const { ids, toggle, loading } = useWishlist();
  const { user } = useAuth();
  const router = useRouter();
  const isWishlisted = ids.has(productId);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push("/login?redirect=/wishlist");
      return;
    }

    await toggle(productId);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        size === "sm" ? "h-7 w-7" : "h-9 w-9",
        isWishlisted
          ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
          : "bg-background/80 text-muted-foreground hover:text-destructive hover:bg-destructive/10",
        className
      )}
    >
      <Heart
        className={cn(size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4", isWishlisted && "fill-current")}
      />
    </button>
  );
}
