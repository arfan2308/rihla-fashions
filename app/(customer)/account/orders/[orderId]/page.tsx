"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package, AlertCircle } from "lucide-react";
import Container from "@/components/layout/Container";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/common/Toast";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: unknown;
  discount: unknown;
  shippingCharge: unknown;
  total: unknown;
  trackingNumber: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  coupon: { code: string } | null;
  addressSnapshot: {
    name: string; phone?: string; line1: string; line2?: string | null;
    city: string; state: string; pincode: string; country: string;
  };
  items: {
    id: string;
    quantity: number;
    price: unknown;
    total: unknown;
    product: { name: string; slug: string; images: { url: string; isPrimary: boolean }[] };
    variant: { sku: string; attributes: Record<string, string> };
  }[];
}

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/account/orders/${orderId}`);
      const data = await res.json() as { success: boolean; data: OrderDetail; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load order");
      setOrder(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { void loadOrder(); }, [loadOrder]);

  async function handleCancel() {
    if (!confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/account/orders/${orderId}/cancel`, { method: "POST" });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to cancel");
      notify.success("Order cancelled successfully");
      await loadOrder();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (error) return (
    <Container className="py-8 max-w-3xl">
      <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <AlertCircle className="h-4 w-4 shrink-0" />
        {error}
      </div>
    </Container>
  );
  if (!order) return null;

  const addr = order.addressSnapshot;
  const canCancel = ["PENDING", "CONFIRMED"].includes(order.status);
  const orderAge = Date.now() - new Date(order.createdAt).getTime();
  const withinCancellationWindow = orderAge < 24 * 60 * 60 * 1000;

  return (
    <Container className="py-8 max-w-3xl">
      {/* Header */}
      <div className="mb-6 flex items-start gap-4 flex-wrap justify-between">
        <div className="flex items-center gap-3">
          <Link href="/account/orders" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-display font-normal font-mono text-foreground">{order.orderNumber}</h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
        {canCancel && withinCancellationWindow && (
          <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/5" disabled={cancelling} onClick={() => void handleCancel()}>
            {cancelling ? "Cancelling…" : "Cancel Order"}
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left column */}
        <div className="md:col-span-2 space-y-6">
          {/* Items */}
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            <div className="px-4 py-3">
              <h2 className="text-sm font-semibold text-foreground">Items Ordered</h2>
            </div>
            {order.items.map((item) => {
              const attrs = item.variant?.attributes as Record<string, string> ?? {};
              const attrText = Object.values(attrs).filter(Boolean).join(" / ");
              const img = item.product.images[0]?.url ?? null;
              return (
                <div key={item.id} className="flex gap-3 p-4">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {img ? (
                      <Image src={img} alt={item.product.name} fill className="object-cover" sizes="56px" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center"><Package className="h-5 w-5 text-muted-foreground" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.slug}`} className="text-sm font-medium text-foreground hover:underline line-clamp-1">{item.product.name}</Link>
                    {attrText && <p className="text-xs text-muted-foreground">{attrText}</p>}
                    <p className="text-xs text-muted-foreground">SKU: {item.variant.sku}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-foreground">{fmt.format(Number(item.total))}</p>
                    <p className="text-xs text-muted-foreground">{fmt.format(Number(item.price))} × {item.quantity}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Totals */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{fmt.format(Number(order.subtotal))}</span></div>
            {Number(order.discount) > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount{order.coupon ? ` (${order.coupon.code})` : ""}</span>
                <span>−{fmt.format(Number(order.discount))}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Shipping</span>
              <span className={Number(order.shippingCharge) === 0 ? "text-success" : ""}>{Number(order.shippingCharge) === 0 ? "FREE" : fmt.format(Number(order.shippingCharge))}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
              <span>Total</span><span>{fmt.format(Number(order.total))}</span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Timeline */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground mb-4">Order Status</h2>
            <OrderTimeline
              status={order.status}
              createdAt={order.createdAt}
              updatedAt={order.updatedAt}
              trackingNumber={order.trackingNumber}
            />
          </div>

          {/* Delivery address */}
          <div className="rounded-xl border border-border bg-card p-4 text-sm space-y-1">
            <h2 className="font-semibold text-foreground mb-2">Deliver To</h2>
            <p className="font-medium text-foreground">{addr.name}</p>
            {addr.phone && <p className="text-muted-foreground">{addr.phone}</p>}
            <p className="text-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
            <p className="text-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
            <p className="text-muted-foreground">{addr.country}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}
