import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package } from "lucide-react";
import Container from "@/components/layout/Container";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import AdminOrderActions from "./_components/AdminOrderActions";
import { getAdminOrderDetail } from "@/services/order.service";
import { requireAdmin } from "@/lib/auth/session";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

interface Props { params: Promise<{ id: string }> }

export default async function AdminOrderDetailPage({ params }: Props) {
  await requireAdmin().catch(() => notFound());

  const { id } = await params;
  type AdminOrder = Awaited<ReturnType<typeof getAdminOrderDetail>> & {
    user: { id: string; name: string; email: string; phone: string | null };
  };

  let order: AdminOrder;
  try {
    order = await getAdminOrderDetail(id) as AdminOrder;
  } catch {
    notFound();
  }

  const addr = order.addressSnapshot as {
    name: string; phone?: string; line1: string; line2?: string | null;
    city: string; state: string; pincode: string; country: string;
  };

  return (
    <Container className="py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6 flex items-start gap-4 flex-wrap justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/orders" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-display font-normal font-mono text-foreground">{order.orderNumber}</h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>
        {/* Client-side status + refund actions */}
        <AdminOrderActions
          orderId={order.id}
          currentStatus={order.status}
          hasPaymentId={!!order.razorpayPaymentId}
        />
      </div>

      {/* Customer info */}
      <div className="mb-6 rounded-xl border border-border bg-card p-4 text-sm space-y-1">
        <p className="font-semibold text-foreground">{order.user.name}</p>
        <p className="text-muted-foreground">{order.user.email}</p>
        {order.user.phone && <p className="text-muted-foreground">{order.user.phone}</p>}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left */}
        <div className="md:col-span-2 space-y-6">
          {/* Items */}
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            <div className="px-4 py-3"><h2 className="text-sm font-semibold text-foreground">Items</h2></div>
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
                    <p className="text-sm font-medium text-foreground line-clamp-1">{item.product.name}</p>
                    {attrText && <p className="text-xs text-muted-foreground">{attrText}</p>}
                    <p className="text-xs font-mono text-muted-foreground">{item.variant.sku}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">{fmt.format(Number(item.total))}</p>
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
              <span>{Number(order.shippingCharge) === 0 ? "FREE" : fmt.format(Number(order.shippingCharge))}</span>
            </div>
            <div className="border-t border-border pt-2 flex justify-between font-semibold text-foreground">
              <span>Total</span><span>{fmt.format(Number(order.total))}</span>
            </div>
          </div>

          {/* Payment info */}
          {(order.razorpayOrderId ?? order.razorpayPaymentId) && (
            <div className="rounded-xl border border-border bg-card p-4 text-sm space-y-1">
              <h2 className="font-semibold text-foreground mb-2">Payment</h2>
              {order.razorpayOrderId && <p className="text-muted-foreground">Rzp Order: <span className="font-mono text-foreground">{order.razorpayOrderId}</span></p>}
              {order.razorpayPaymentId && <p className="text-muted-foreground">Rzp Payment: <span className="font-mono text-foreground">{order.razorpayPaymentId}</span></p>}
            </div>
          )}
        </div>

        {/* Right */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold text-foreground mb-4">Timeline</h2>
            <OrderTimeline
              status={order.status}
              createdAt={order.createdAt}
              updatedAt={order.updatedAt}
              trackingNumber={order.trackingNumber}
            />
          </div>

          <div className="rounded-xl border border-border bg-card p-4 text-sm space-y-1">
            <h2 className="font-semibold text-foreground mb-2">Delivery Address</h2>
            <p className="font-medium text-foreground">{addr.name}</p>
            {addr.phone && <p className="text-muted-foreground">{addr.phone}</p>}
            <p className="text-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
            <p className="text-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}
