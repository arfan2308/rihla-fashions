import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  PENDING:        { label: "Pending",        className: "bg-warning/10 text-warning-foreground" },
  CONFIRMED:      { label: "Confirmed",      className: "bg-info/10 text-info" },
  PROCESSING:     { label: "Processing",     className: "bg-warning/10 text-warning-foreground" },
  SHIPPED:        { label: "Shipped",        className: "bg-info/10 text-info" },
  DELIVERED:      { label: "Delivered",      className: "bg-success/10 text-success" },
  CANCELLED:      { label: "Cancelled",      className: "bg-error/10 text-error" },
  PAYMENT_FAILED: { label: "Payment Failed", className: "bg-error/10 text-error" },
  RETURNED:       { label: "Returned",       className: "bg-muted text-muted-foreground" },
};

interface OrderStatusBadgeProps {
  status: string;
  className?: string;
}

export default function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: "bg-muted text-muted-foreground" };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  );
}
