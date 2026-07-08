import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const days = Math.min(365, Math.max(7, parseInt(searchParams.get("days") ?? "30")));

  const now = new Date();
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const prevStartDate = new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000);

  const CONFIRMED_STATUSES = ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

  const [
    revenueOrders,
    prevRevenueOrders,
    allOrderStatuses,
    totalCustomers,
    newCustomers,
    topProductItems,
    lowStockVariants,
    recentOrders,
    productCount,
    activeCoupons,
    pendingOrders,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: startDate }, status: { in: [...CONFIRMED_STATUSES] } },
      select: { total: true, createdAt: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: prevStartDate, lt: startDate }, status: { in: [...CONFIRMED_STATUSES] } },
      select: { total: true },
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
    prisma.user.count({ where: { role: { name: "CUSTOMER" }, createdAt: { gte: startDate } } }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true, total: true },
      where: { order: { status: { in: [...CONFIRMED_STATUSES] }, createdAt: { gte: startDate } } },
      orderBy: { _sum: { total: "desc" } },
      take: 5,
    }),
    prisma.productVariant.findMany({
      where: { isActive: true, stockQuantity: { lte: 10 } },
      select: {
        sku: true, stockQuantity: true, lowStockThreshold: true,
        attributes: true,
        product: { select: { name: true } },
      },
      orderBy: { stockQuantity: "asc" },
      take: 10,
    }),
    prisma.order.findMany({
      where: {},
      select: {
        id: true, orderNumber: true, status: true, total: true, createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.product.count(),
    prisma.coupon.count({ where: { isActive: true } }),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);

  // ── Revenue trend (group by date) ──────────────────────────────────────────
  const trendMap = new Map<string, { revenue: number; orders: number }>();
  for (let d = 0; d < days; d++) {
    const dt = new Date(startDate.getTime() + d * 24 * 60 * 60 * 1000);
    const key = dt.toISOString().slice(0, 10);
    trendMap.set(key, { revenue: 0, orders: 0 });
  }
  for (const o of revenueOrders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const slot = trendMap.get(key);
    if (slot) {
      slot.revenue += Number(o.total);
      slot.orders += 1;
    }
  }
  const revenueTrend = Array.from(trendMap.entries()).map(([date, v]) => ({
    date,
    revenue: Math.round(v.revenue),
    orders: v.orders,
  }));

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const totalRevenue = revenueOrders.reduce((s, o) => s + Number(o.total), 0);
  const prevRevenue = prevRevenueOrders.reduce((s, o) => s + Number(o.total), 0);
  const revenueGrowth = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : null;
  const avgOrderValue = revenueOrders.length > 0 ? totalRevenue / revenueOrders.length : 0;

  const statusColorMap: Record<string, string> = {
    PENDING: "#f59e0b",
    CONFIRMED: "#3b82f6",
    PROCESSING: "#8b5cf6",
    SHIPPED: "#06b6d4",
    DELIVERED: "#10b981",
    CANCELLED: "#ef4444",
    PAYMENT_FAILED: "#f97316",
    RETURNED: "#6b7280",
  };
  const orderStatusDistribution = allOrderStatuses.map((g) => ({
    status: g.status,
    count: g._count._all,
    color: statusColorMap[g.status] ?? "#9ca3af",
  }));
  const totalOrderCount = orderStatusDistribution.reduce((s, g) => s + g.count, 0);

  // ── Top products ───────────────────────────────────────────────────────────
  const productIds = topProductItems.map((p) => p.productId);
  const productNames = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true },
  });
  const nameMap = new Map(productNames.map((p) => [p.id, p.name]));
  const topProducts = topProductItems.map((p) => ({
    name: nameMap.get(p.productId) ?? "Unknown",
    sold: p._sum.quantity ?? 0,
    revenue: Math.round(Number(p._sum.total ?? 0)),
  }));

  // ── Low stock ──────────────────────────────────────────────────────────────
  const lowStockAlerts = lowStockVariants.map((v) => ({
    productName: v.product.name,
    sku: v.sku,
    variant: Object.values(v.attributes as Record<string, string>).join(" / ") || "Default",
    stock: v.stockQuantity,
    threshold: v.lowStockThreshold,
  }));

  // ── Coupon analytics ───────────────────────────────────────────────────────
  const couponUsages = await prisma.couponUsage.findMany({
    where: { usedAt: { gte: startDate } },
    include: { coupon: { select: { code: true } }, order: { select: { discount: true } } },
  });
  const couponMap = new Map<string, { code: string; uses: number; discount: number }>();
  for (const u of couponUsages) {
    const code = u.coupon.code;
    const discount = Number(u.order?.discount ?? 0);
    const existing = couponMap.get(code) ?? { code, uses: 0, discount: 0 };
    existing.uses += 1;
    existing.discount += discount;
    couponMap.set(code, existing);
  }
  const couponAnalytics = Array.from(couponMap.values())
    .sort((a, b) => b.uses - a.uses)
    .slice(0, 5);
  const totalDiscount = couponUsages.reduce((s, u) => s + Number(u.order?.discount ?? 0), 0);

  return NextResponse.json({
    success: true,
    data: {
      period: `${days}d`,
      kpis: {
        totalRevenue: Math.round(totalRevenue),
        revenueGrowth,
        totalOrders: totalOrderCount,
        pendingOrders,
        avgOrderValue: Math.round(avgOrderValue),
        totalCustomers,
        newCustomers,
        prevCustomers: totalCustomers - newCustomers,
        lowStockProducts: lowStockAlerts.length,
        activeCoupons,
        totalProducts: productCount,
        totalDiscount: Math.round(totalDiscount),
      },
      revenueTrend,
      orderStatusDistribution,
      topProducts,
      lowStockAlerts,
      couponAnalytics,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customer: o.user.name,
        email: o.user.email,
        total: Number(o.total),
        status: o.status,
        createdAt: o.createdAt.toISOString(),
      })),
    },
  });
}
