import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, MapPin, ShoppingBag, CheckCircle2, XCircle } from "lucide-react";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import AdminShell from "@/components/admin/AdminShell";
import Container from "@/components/layout/Container";
import { prisma } from "@/lib/prisma";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdminOrRedirect();
  const { id } = await params;

  const customer = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatar: true,
      isActive: true,
      createdAt: true,
      googleId: true,
      addresses: {
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, phone: true, line1: true, line2: true, city: true, state: true, pincode: true, country: true, label: true, isDefault: true },
      },
      orders: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: {
          id: true, orderNumber: true, status: true, total: true, createdAt: true,
          _count: { select: { items: true } },
        },
      },
      _count: { select: { orders: true } },
    },
  });

  if (!customer) notFound();

  const totalSpend = await prisma.order.aggregate({
    where: { userId: id, status: { notIn: ["CANCELLED", "PAYMENT_FAILED"] } },
    _sum: { total: true },
  });

  return (
    <AdminShell user={user}>
      <Container className="py-8 max-w-5xl">
        <div className="mb-6">
          <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customers
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-start gap-4 mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-xl font-display font-normal text-primary">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-display font-normal text-foreground">{customer.name}</h1>
              {customer.isActive ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3 w-3" /> Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                  <XCircle className="h-3 w-3" /> Inactive
                </span>
              )}
              {customer.googleId && (
                <span className="rounded-full bg-info/10 px-2 py-0.5 text-xs font-medium text-info">Google</span>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mt-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{customer.email}</span>
              {customer.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</span>}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">Member since {new Date(customer.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Orders</p>
            <p className="text-2xl font-semibold text-foreground">{customer._count.orders}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-1">Total Spend</p>
            <p className="text-2xl font-semibold text-foreground">{fmt.format(Number(totalSpend._sum.total ?? 0))}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground mb-1">Saved Addresses</p>
            <p className="text-2xl font-semibold text-foreground">{customer.addresses.length}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Orders */}
          <div>
            <h2 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" /> Recent Orders
            </h2>
            {customer.orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <div className="space-y-2">
                {customer.orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                    <div>
                      <Link href={`/admin/orders/${order.id}`} className="font-mono font-medium text-primary hover:underline text-xs">
                        {order.orderNumber}
                      </Link>
                      <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString("en-IN")} · {order._count.items} item{order._count.items !== 1 ? "s" : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">{fmt.format(Number(order.total))}</p>
                      <span className={`text-[10px] font-medium rounded-full px-1.5 py-0.5 ${
                        order.status === "DELIVERED" ? "bg-success/10 text-success" :
                        order.status === "CANCELLED" || order.status === "PAYMENT_FAILED" ? "bg-destructive/10 text-destructive" :
                        "bg-muted text-muted-foreground"
                      }`}>{order.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Addresses */}
          <div>
            <h2 className="text-base font-medium text-foreground mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4" /> Saved Addresses
            </h2>
            {customer.addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No addresses saved.</p>
            ) : (
              <div className="space-y-2">
                {customer.addresses.map((addr) => (
                  <div key={addr.id} className="rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium text-foreground">{addr.name}</span>
                      {addr.label && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{addr.label}</span>}
                      {addr.isDefault && <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary font-medium">Default</span>}
                    </div>
                    <p className="text-muted-foreground text-xs">{addr.phone}</p>
                    <p className="text-muted-foreground text-xs">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} — {addr.pincode}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </AdminShell>
  );
}
