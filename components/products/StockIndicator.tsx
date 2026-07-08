import { cn } from "@/lib/utils";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface StockIndicatorProps {
  stockQuantity: number;
  reservedQuantity?: number;
  lowStockThreshold?: number;
  className?: string;
}

export default function StockIndicator({
  stockQuantity,
  reservedQuantity = 0,
  lowStockThreshold = 5,
  className,
}: StockIndicatorProps) {
  const available = stockQuantity - reservedQuantity;

  if (available <= 0) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-error", className)}>
        <XCircle className="h-4 w-4" />
        Out of Stock
      </span>
    );
  }

  if (available <= lowStockThreshold) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-warning", className)}>
        <AlertTriangle className="h-4 w-4" />
        Only {available} left
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-medium text-success", className)}>
      <CheckCircle className="h-4 w-4" />
      In Stock
    </span>
  );
}
