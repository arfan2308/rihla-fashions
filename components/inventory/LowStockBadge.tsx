import Badge from "@/components/common/Badge";

interface LowStockBadgeProps {
  stockQuantity: number;
  threshold: number;
  className?: string;
}

export default function LowStockBadge({ stockQuantity, threshold, className }: LowStockBadgeProps) {
  if (stockQuantity === 0)
    return <Badge variant="error" dot className={className}>Out of Stock</Badge>;
  if (stockQuantity <= threshold)
    return <Badge variant="warning" dot className={className}>Low Stock</Badge>;
  return <Badge variant="success" dot className={className}>In Stock</Badge>;
}
