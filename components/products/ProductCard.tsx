import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import PriceDisplay from "./PriceDisplay";
import Badge from "@/components/common/Badge";

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  image?: string | null;
  imageAlt?: string;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  category?: string;
  className?: string;
}

export default function ProductCard({
  name, slug, price, salePrice, image, imageAlt, isFeatured, isNewArrival, isBestSeller, category, className,
}: ProductCardProps) {
  const hasSale = !!salePrice && salePrice < price;

  return (
    <Link
      href={`/product/${slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden bg-background transition-all duration-300 border border-border/40 hover:border-border hover:shadow-lg",
        className
      )}
    >
      {/* Product Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-muted/30">
        {image ? (
          <Image
            src={image}
            alt={imageAlt ?? name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-all duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-muted/30">
            <span className="text-muted-foreground/30 text-xs font-light">No image</span>
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {isNewArrival && (
            <Badge variant="default" className="text-[10px] font-semibold uppercase tracking-wider shadow-sm">
              New
            </Badge>
          )}
          {isBestSeller && (
            <Badge variant="warning" className="text-[10px] font-semibold uppercase tracking-wider shadow-sm">
              Bestseller
            </Badge>
          )}
          {hasSale && (
            <Badge variant="error" className="text-[10px] font-semibold uppercase tracking-wider shadow-sm">
              Sale
            </Badge>
          )}
          {isFeatured && !isNewArrival && !isBestSeller && !hasSale && (
            <Badge variant="muted" className="text-[10px] font-semibold uppercase tracking-wider shadow-sm">
              Featured
            </Badge>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        {category && (
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
            {category}
          </p>
        )}
        <h3 className="font-medium text-sm text-foreground line-clamp-2 leading-snug transition-colors duration-200 group-hover:text-primary">
          {name}
        </h3>
        <div className="mt-auto pt-1">
          <PriceDisplay price={price} salePrice={salePrice} size="sm" />
        </div>
      </div>
    </Link>
  );
}
