import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { prisma } from "@/lib/prisma";
import Container from "@/components/layout/Container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Package, Users, Tag, TrendingUp, AlertTriangle, IndianRupee, Clock } from "lucide-react";
import DashboardAnalytics from "./_components/DashboardAnalytics";

export const metadata: Metadata = { title: "Dashboard" };

async function getToplineStats() {
  const [orderCount, productCount, customerCount, couponCount, pendingOrders] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
    prisma.coupon.count({ where: { isActive: true } }),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);

  const [revenueResult, lowStockCount] = await Promise.all([
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] } },
    }),
    prisma.productVariant.count({
      where: { isActive: true, stockQuantity: { lte: 10 } },
    }),
  ]);

  const revenue = Number(revenueResult._sum.total ?? 0);
  const fmtRev = revenue >= 100000
    ? `₹${(revenue / 100000).toFixed(1)}L`
    : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(revenue);

  return { orderCount, productCount, customerCount, couponCount, pendingOrders, lowStockCount, revenue, fmtRev };
}

export default async function AdminDashboardPage() {
  await requireAdminOrRedirect();
  const stats = await getToplineStats();

  const toplineCards = [
    { title: "Total Revenue", value: stats.fmtRev, icon: IndianRupee, desc: "Confirmed + delivered", color: "text-primary", highlight: true },
    { title: "All-time Orders", value: stats.orderCount.toLocaleString(), icon: ShoppingCart, desc: "Lifetime orders" },
    { title: "Pending Orders", value: stats.pendingOrders.toLocaleString(), icon: Clock, desc: "Awaiting confirmation", color: stats.pendingOrders > 0 ? "text-warning-foreground bg-warning/10 px-1.5 py-0.5 rounded" : "" },
    { title: "Products", value: stats.productCount.toLocaleString(), icon: Package, desc: "In catalogue" },
    { title: "Customers", value: stats.customerCount.toLocaleString(), icon: Users, desc: "Registered accounts" },
    { title: "Active Coupons", value: stats.couponCount.toLocaleString(), icon: Tag, desc: "Currently live" },
    { title: "Low Stock", value: stats.lowStockCount.toLocaleString(), icon: AlertTriangle, desc: "Variants ≤ 10 units", color: stats.lowStockCount > 0 ? "text-error bg-error/10 px-1.5 py-0.5 rounded" : "text-muted-foreground" },
    { title: "Analytics", value: "Live", icon: TrendingUp, desc: "See charts below", color: "text-primary uppercase font-medium tracking-widest text-xs" },
  ];

  return (
    <Container className="py-10 space-y-8 max-w-[1600px] mx-auto">
      {/* Luxury Brand Header Hero */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border/40">
        <div className="space-y-1">
          <span className="text-[10px] font-medium uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-full">
            Rihla Fashions Administration
          </span>
          <h1 className="text-3xl font-display font-normal tracking-tight text-foreground sm:text-4xl mt-2">
            Business Overview
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl font-medium">
            Real-time commercial vitals, automated inventory health tracking, and system performance metrics.
          </p>
        </div>
      </div>

      {/* Top-line KPI Cards (SSR Grid) */}
      <div className="grid gap-3.5 grid-cols-2 md:grid-cols-4 xl:grid-cols-8">
        {toplineCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card 
              key={card.title} 
              className={`min-w-0 bg-background border border-border/60 rounded-xl transition-all duration-200 hover:shadow-sm hover:border-border/100 group relative overflow-hidden ${
                card.highlight ? 'ring-1 ring-primary/20 bg-gradient-to-b from-background to-primary/5 shadow-sm' : ''
              }`}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-1.5 pt-4 px-4 space-y-0">
                <CardTitle className="text-[10px] font-medium text-muted-foreground/80 tracking-wider uppercase truncate leading-none">
                  {card.title}
                </CardTitle>
                <div className="p-1 rounded bg-muted/60 group-hover:bg-background text-muted-foreground group-hover:text-primary transition-colors border border-transparent group-hover:border-border/40 shrink-0">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                </div>
              </CardHeader>
              <CardContent className="pb-4 px-4 flex flex-col justify-between min-h-[64px]">
                <div>
                  <p className={`text-xl font-semibold tabular-nums tracking-tight leading-tight ${card.color ?? "text-foreground"}`}>
                    {card.value}
                  </p>
                </div>
                <p className="text-[11px] font-medium text-muted-foreground mt-1 truncate" title={card.desc}>
                  {card.desc}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Interactive Analytics Partition */}
      <div className="pt-2">
        <DashboardAnalytics />
      </div>
    </Container>
  );
}