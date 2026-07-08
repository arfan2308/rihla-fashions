import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";

interface PriceDisplayProps {
  price: number;
  salePrice?: number | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function PriceDisplay({ price, salePrice, className, size = "md" }: PriceDisplayProps) {
  const hasSale = !!salePrice && salePrice < price;
  const discount = hasSale ? Math.round(((price - salePrice!) / price) * 100) : 0;

  const sizeMap = {
    sm: { 
      current: "text-sm font-semibold tracking-tight", 
      original: "text-xs font-light", 
      badge: "text-[10px] px-1.5 py-0.5" 
    },
    md: { 
      current: "text-base font-semibold tracking-tight", 
      original: "text-sm font-light", 
      badge: "text-xs px-2 py-0.5" 
    },
    lg: { 
      current: "text-2xl font-semibold tracking-tight", 
      original: "text-base font-light", 
      badge: "text-sm px-2.5 py-1" 
    },
  };
  const sz = sizeMap[size];

  return (
    <div className={cn("flex items-center gap-2 flex-wrap", className)}>
      <span className={cn(sz.current, hasSale ? "text-primary" : "text-foreground")}>
        {formatCurrency(hasSale ? salePrice! : price)}
      </span>
      {hasSale && (
        <>
          <span className={cn(sz.original, "line-through text-muted-foreground/60")}>
            {formatCurrency(price)}
          </span>
          <span className={cn(
            "rounded-sm bg-primary/10 text-primary font-medium uppercase tracking-wide",
            sz.badge
          )}>
            -{discount}%
          </span>
        </>
      )}
    </div>
  );
}
