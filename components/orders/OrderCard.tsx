import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Package } from "lucide-react";
import OrderStatusBadge from "./OrderStatusBadge";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

interface OrderCardItem {
  quantity: number;
  product: { name: string; images: { url: string; isPrimary: boolean }[] };
}

interface OrderCardProps {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    total: unknown;
    createdAt: Date | string;
    trackingNumber: string | null;
    items: OrderCardItem[];
  };
}

export default function OrderCard({ order }: OrderCardProps) {
  const firstImage = order.items[0]?.product.images[0]?.url ?? null;
  const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <Link
      href={`/account/orders/${order.id}`}
      className="block rounded-xl border border-border bg-card hover:shadow-sm transition-shadow"
    >
      <div className="flex items-start gap-4 p-4">
        {/* Thumbnail */}
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
          {firstImage ? (
            <Image src={firstImage} alt={order.items[0]?.product.name ?? ""} fill className="object-cover" sizes="64px" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-6 w-6 text-muted-foreground" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-mono font-semibold text-foreground truncate">{order.orderNumber}</p>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="text-xs text-muted-foreground">{date} · {itemCount} item{itemCount !== 1 ? "s" : ""}</p>
          {order.trackingNumber && (
            <p className="text-xs text-muted-foreground">
              Tracking: <span className="font-mono text-foreground">{order.trackingNumber}</span>
            </p>
          )}
        </div>

        {/* Amount + arrow */}
        <div className="flex items-center gap-1 shrink-0">
          <p className="text-sm font-semibold text-foreground">{fmt.format(Number(order.total))}</p>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </Link>
  );
}
