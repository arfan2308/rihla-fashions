"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Eye, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWishlist } from "@/features/wishlist/useWishlist";
import { formatCurrency } from "@/lib/utils";

interface ProductImage {
  url: string;
  alt?: string | null;
  isPrimary?: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  images: ProductImage[];
  price: number;
  salePrice: number | null;
}

interface LuxuryProductCardProps {
  product: Product;
  badgeText?: string;
}

export default function LuxuryProductCard({ product, badgeText }: LuxuryProductCardProps) {
  const { ids: wishlistIds, toggle: wishlistToggle } = useWishlist();
  const isWishlisted = wishlistIds.has(product.id);
  const [isHovered, setIsHovered] = useState(false);

  const primaryImage =
    (product.images.find((i) => i.isPrimary) ?? product.images[0])?.url ?? "/placeholder.jpg";
  const secondaryImage = product.images[1]?.url ?? primaryImage;

  const discount = product.salePrice && product.price > product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;

  return (
    <div 
      className="group relative bg-background flex flex-col overflow-hidden transition-all duration-300 hover:shadow-lg border border-border/40 hover:border-border"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted/30 block">
        <Link
          href={`/product/${product.slug}`}
          className="absolute inset-0 z-0"
          tabIndex={-1}
          aria-label={product.name}
        >
          <Image
            src={isHovered ? secondaryImage : primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-all duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        {(discount > 0 || badgeText) && (
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
            {badgeText && (
              <span className="text-[10px] font-semibold tracking-widest uppercase bg-foreground text-background px-2.5 py-1 shadow-sm">
                {badgeText}
              </span>
            )}
            {discount > 0 && (
              <span className="text-[10px] font-semibold tracking-widest uppercase bg-primary text-primary-foreground px-2.5 py-1 shadow-sm">
                {discount}% OFF
              </span>
            )}
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => { e.stopPropagation(); e.preventDefault(); void wishlistToggle(product.id); }}
          className={cn(
            "absolute top-3 right-3 z-20 p-2.5 rounded-full bg-background/90 backdrop-blur-sm border border-border shadow-sm transition-all duration-200",
            "hover:bg-background hover:shadow-md hover:scale-110",
            isWishlisted && "bg-primary/10 border-primary"
          )}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={cn(
            "h-4 w-4 transition-all duration-200",
            isWishlisted ? "fill-primary text-primary" : "text-muted-foreground"
          )} />
        </button>

        {/* Hover Actions */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-2 z-10">
          <Link
            href={`/product/${product.slug}`}
            className="flex-1 bg-background text-foreground text-[10px] font-medium uppercase tracking-widest py-2.5 px-4 hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex items-center justify-center gap-2 shadow-sm rounded-sm"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            View Product
          </Link>
          <Link
            href={`/product/${product.slug}`}
            className="p-2.5 bg-background/20 backdrop-blur-sm border border-background/30 text-background hover:bg-background/30 transition-all duration-300 shadow-sm rounded-sm"
            title="Quick View"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-4 pb-3 px-3 flex flex-col flex-1 space-y-2">
        <Link 
          href={`/product/${product.slug}`} 
          className="text-sm font-medium text-foreground line-clamp-2 leading-snug hover:text-primary transition-colors duration-300 block"
        >
          {product.name}
        </Link>
        
        <div className="flex items-center gap-2 pt-0.5">
          {product.salePrice ? (
            <>
              <span className="text-sm font-semibold text-primary tracking-tight">
                {formatCurrency(product.salePrice)}
              </span>
              <span className="text-xs text-muted-foreground/60 line-through font-light">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="text-sm font-semibold text-foreground tracking-tight">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}