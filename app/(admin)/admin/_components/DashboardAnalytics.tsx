"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { 
  TrendingUp, TrendingDown, Minus, AlertTriangle, RefreshCw,
  IndianRupee, ShoppingBag, DollarSign, Users, Ticket, Layers, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import OrderStatusBadge from "@/components/orders/OrderStatusBadge";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const fmtShort = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : fmt.format(n);

const PERIOD_OPTIONS = [
  { label: "7 Days", value: 7 },
  { label: "30 Days", value: 30 },
  { label: "90 Days", value: 90 },
  { label: "1 Year", value: 365 },
];

interface AnalyticsData {
  period: string;
  kpis: {
    totalRevenue: number;
    revenueGrowth: number | null;
    totalOrders: number;
    pendingOrders: number;
    avgOrderValue: number;
    totalCustomers: number;
    newCustomers: number;
    lowStockProducts: number;
    activeCoupons: number;
    totalProducts: number;
    totalDiscount: number;
  };
  revenueTrend: { date: string; revenue: number; orders: number }[];
  orderStatusDistribution: { status: string; count: number; color: string }[];
  topProducts: { name: string; sold: number; revenue: number }[];
  lowStockAlerts: { productName: string; sku: string; variant: string; stock: number; threshold: number }[];
  couponAnalytics: { code: string; uses: number; discount: number }[];
  recentOrders: { id: string; orderNumber: string; customer: string; email: string; total: number; status: string; createdAt: string }[];
}

function GrowthBadge({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs text-muted-foreground/80 font-medium">vs prev period</span>;
  const positive = value >= 0;
  const Icon = value === 0 ? Minus : positive ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md ${
      positive ? "bg-success/10 text-success" : "bg-error/10 text-error"
    }`}>
      <Icon className="h-3 w-3 shrink-0" />
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export default function DashboardAnalytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async (d: number) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/analytics?days=${d}`);
      const json = await res.json() as { success: boolean; data: AnalyticsData; error?: string };
      if (!res.ok || !json.success) throw new Error(json.error ?? "Failed to load analytics");
      setData(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchData(days); }, [fetchData, days]);

  if (error) return (
    <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive shadow-sm flex items-center justify-between backdrop-blur-sm animate-in fade-in-50 duration-200">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
        <span>{error}</span>
      </div>
      <button onClick={() => void fetchData(days)} className="font-semibold underline underline-offset-2 hover:text-destructive/80 transition-colors">
        Retry
      </button>
    </div>
  );

  const kpiCards = data ? [
    {
      title: "Total Revenue",
      value: fmtShort(data.kpis.totalRevenue),
      sub: <GrowthBadge value={data.kpis.revenueGrowth} />,
      icon: IndianRupee,
      highlight: true
    },
    {
      title: "Total Orders",
      value: data.kpis.totalOrders.toLocaleString(),
      sub: <span className="text-xs font-medium text-warning-foreground bg-warning/10 px-2 py-0.5 rounded-md">{data.kpis.pendingOrders} pending</span>,
      icon: ShoppingBag,
    },
    {
      title: "Avg. Order Value",
      value: fmtShort(data.kpis.avgOrderValue),
      sub: <span className="text-xs text-muted-foreground font-medium">per confirmed order</span>,
      icon: DollarSign,
    },
    {
      title: "Customers",
      value: data.kpis.totalCustomers.toLocaleString(),
      sub: <span className="text-xs font-medium text-success bg-success/10 px-2 py-0.5 rounded-md">+{data.kpis.newCustomers} new</span>,
      icon: Users,
    },
    {
      title: "Total Discount",
      value: fmtShort(data.kpis.totalDiscount),
      sub: <span className="text-xs text-muted-foreground font-medium">{data.kpis.activeCoupons} active coupons</span>,
      icon: Ticket,
    },
    {
      title: "Low Stock",
      value: data.kpis.lowStockProducts.toString(),
      sub: <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${data.kpis.lowStockProducts > 0 ? "bg-warning/10 text-warning-foreground animate-pulse" : "bg-muted text-muted-foreground"}`}>variants need attention</span>,
      icon: Layers,
    },
  ] : [];

  const skeletonCard = (
    <div className="h-28 rounded-xl border border-border/60 bg-background p-5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="h-3 w-20 bg-muted animate-pulse rounded-md" />
        <div className="h-4 w-4 bg-muted animate-pulse rounded-md" />
      </div>
      <div className="h-6 w-28 bg-muted animate-pulse rounded-md" />
      <div className="h-3 w-16 bg-muted animate-pulse rounded-md" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto p-1 text-foreground">
      {/* Header Controls & Period Selector */}
      <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-border/40">
        <div className="bg-muted/60 p-1 rounded-xl border border-border/40 flex items-center gap-1 shadow-inner">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setDays(opt.value)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                days === opt.value
                  ? "bg-background text-foreground border-border shadow-sm font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-background/40"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9 w-9 rounded-xl border-border/60 shadow-sm hover:bg-muted hover:text-foreground active:scale-95 transition-all" 
          onClick={() => void fetchData(days)} 
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-primary" : "text-muted-foreground"}`} />
        </Button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i}>{skeletonCard}</div>)
          : kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <Card key={card.title} className={`group bg-background border border-border/60 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden ${card.highlight ? 'ring-1 ring-primary/20 bg-gradient-to-b from-background to-primary/5' : ''}`}>
                  <CardContent className="pt-5 pb-4 px-5 flex flex-col justify-between h-full min-h-[116px]">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium tracking-wider text-muted-foreground/80 uppercase mb-1">{card.title}</p>
                      <div className={`p-1.5 rounded-lg transition-colors duration-200 bg-muted/60 text-muted-foreground group-hover:bg-background group-hover:text-primary border border-transparent group-hover:border-primary/20`}>
                        <Icon className="h-4 w-4 shrink-0" />
                      </div>
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <p className={`text-2xl font-semibold tracking-tight tabular-nums ${card.highlight ? "text-primary" : "text-foreground"}`}>
                        {card.value}
                      </p>
                      <div className="flex items-center pt-0.5">{card.sub}</div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
        }
      </div>

      {/* Revenue Trend Main Chart */}
      <Card className="bg-background border border-border/60 rounded-xl shadow-sm overflow-hidden">
        <CardHeader className="pb-4 pt-5 px-6 border-b border-border/30 bg-muted/20">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-sm font-medium tracking-tight text-foreground">Revenue Trend</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Historical visual breakdown of generated earnings vs incoming orders</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {loading ? (
            <div className="h-64 bg-muted/40 animate-pulse rounded-xl border border-dashed border-border" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.revenueTrend ?? []} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} opacity={0.6} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => {
                      const d = new Date(v);
                      return `${d.getDate()}/${d.getMonth() + 1}`;
                    }}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)", fontWeight: 500 }}
                    stroke="transparent"
                    dy={10}
                  />
                  <YAxis 
                    tickFormatter={(v: number) => fmtShort(v)} 
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)", fontWeight: 500 }} 
                    stroke="transparent" 
                    dx={-5}
                  />
                  <Tooltip
                    cursor={{ stroke: "var(--border)", strokeWidth: 1.5 }}
                    formatter={(value: unknown, name: unknown) => [
                      name === "revenue" ? fmt.format(Number(value)) : Number(value),
                      name === "revenue" ? "Revenue" : "Orders",
                    ] as [string | number, string]}
                    labelFormatter={(label: unknown) => new Date(String(label)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    contentStyle={{ fontSize: 12, borderRadius: "12px", border: "1px solid var(--border)", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", backgroundColor: "var(--background)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12, fontWeight: 500 }} iconType="circle" iconSize={8} />
                  <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 0 }} name="revenue" />
                  <Line type="monotone" dataKey="orders" stroke="var(--info)" strokeWidth={2} strokeDasharray="3 3" dot={false} name="orders" yAxisId={0} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Row: Order Status + Top Products */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Order Status Donut */}
        <Card className="bg-background border border-border/60 rounded-xl shadow-sm">
          <CardHeader className="pb-4 pt-5 px-6 border-b border-border/30 bg-muted/20">
            <CardTitle className="text-sm font-medium tracking-tight text-foreground">Order Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="h-56 bg-muted/40 animate-pulse rounded-xl" />
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
                <div className="w-1/2 min-w-[180px] max-w-[200px] h-[200px] relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data?.orderStatusDistribution ?? []}
                        dataKey="count"
                        nameKey="status"
                        innerRadius={65}
                        outerRadius={85}
                        paddingAngle={3}
                      >
                        {(data?.orderStatusDistribution ?? []).map((entry, i) => (
                          <Cell key={i} fill={entry.color} className="stroke-background stroke-2 focus:outline-none" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: unknown) => [Number(v), "orders"] as [number, string]} contentStyle={{ fontSize: 12, borderRadius: "8px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute flex flex-col items-center justify-center inset-0 pointer-events-none">
                    <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {(data?.orderStatusDistribution ?? []).reduce((acc, curr) => acc + curr.count, 0)}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase font-medium tracking-wider">Total</span>
                  </div>
                </div>
                <ul className="flex-1 w-full space-y-2 border-t sm:border-t-0 sm:border-l border-border/50 pt-4 sm:pt-0 sm:pl-6">
                  {(data?.orderStatusDistribution ?? []).map((s) => (
                    <li key={s.status} className="flex items-center justify-between text-xs py-1 hover:bg-muted/30 px-2 rounded-lg transition-colors">
                      <span className="flex items-center gap-2.5 font-medium text-muted-foreground">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                        {s.status.charAt(0) + s.status.slice(1).toLowerCase().replace("_", " ")}
                      </span>
                      <span className="font-medium tabular-nums text-foreground bg-muted/60 px-2 py-0.5 rounded-md min-w-[32px] text-center">{s.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="bg-background border border-border/60 rounded-xl shadow-sm">
          <CardHeader className="pb-4 pt-5 px-6 border-b border-border/30 bg-muted/20">
            <CardTitle className="text-sm font-medium tracking-tight text-foreground">Top Products by Revenue</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="h-56 bg-muted/40 animate-pulse rounded-xl" />
            ) : (
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.topProducts ?? []} layout="vertical" margin={{ top: 0, right: 8, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} opacity={0.5} />
                    <XAxis type="number" tickFormatter={(v: number) => fmtShort(v)} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} stroke="transparent" />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={90}
                      tick={{ fontSize: 11, fill: "var(--foreground)", fontWeight: 500 }}
                      stroke="transparent"
                      tickFormatter={(v: string) => v.length > 12 ? v.slice(0, 12) + "…" : v}
                    />
                    <Tooltip formatter={(v: unknown) => [fmt.format(Number(v)), "Revenue"]} contentStyle={{ fontSize: 12, borderRadius: "8px" }} />
                    <Bar dataKey="revenue" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row: Low Stock + Coupons */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Low Stock Alerts */}
        <Card className="bg-background border border-border/60 rounded-xl shadow-sm overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-6 border-b border-border/30 bg-muted/20">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium tracking-tight text-foreground">Low Stock Alerts</CardTitle>
              <Link href="/admin/inventory" className="text-xs font-medium text-primary hover:underline flex items-center gap-1 group">
                View all <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="px-6 py-2">
            {loading ? (
              <div className="space-y-2 py-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-10 bg-muted/40 animate-pulse rounded-lg" />)}</div>
            ) : (data?.lowStockAlerts ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-medium text-success bg-success/10 px-3 py-1 rounded-full">All stock levels are healthy ✓</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {(data?.lowStockAlerts ?? []).map((a) => (
                  <div key={a.sku} className="flex items-center justify-between py-3 text-xs hover:bg-muted/20 -mx-2 px-2 rounded-lg transition-colors">
                    <div className="min-w-0 pr-4">
                      <p className="font-medium text-foreground truncate">{a.productName}</p>
                      <p className="text-muted-foreground font-mono text-[11px] mt-0.5">{a.sku} <span className="text-border mx-1">|</span> {a.variant}</p>
                    </div>
                    <div className="shrink-0 ml-auto">
                      {a.stock === 0 ? (
                        <span className="px-2.5 py-1 rounded-md bg-error/10 text-error font-medium tracking-wide uppercase text-[10px]">Out of Stock</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md bg-warning/10 text-warning-foreground font-medium flex items-center gap-1.5 text-[11px]">
                          <AlertTriangle className="h-3 w-3 text-warning-foreground shrink-0" />{a.stock} left
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Coupon Analytics */}
        <Card className="bg-background border border-border/60 rounded-xl shadow-sm overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-6 border-b border-border/30 bg-muted/20">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium tracking-tight text-foreground">Coupon Usage</CardTitle>
              <span className="text-xs font-medium bg-info/10 text-info px-2 py-0.5 rounded-md">Total saved: {fmtShort(data?.kpis.totalDiscount ?? 0)}</span>
            </div>
          </CardHeader>
          <CardContent className="px-6 py-2">
            {loading ? (
              <div className="space-y-2 py-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-10 bg-muted/40 animate-pulse rounded-lg" />)}</div>
            ) : (data?.couponAnalytics ?? []).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <p className="text-xs font-medium">No coupons used in this period</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {(data?.couponAnalytics ?? []).map((c) => (
                  <div key={c.code} className="flex items-center justify-between py-3 text-xs hover:bg-muted/20 -mx-2 px-2 rounded-lg transition-colors">
                    <span className="font-mono font-medium bg-muted border border-border/60 text-foreground px-2.5 py-1 rounded-md tracking-wider">{c.code}</span>
                    <div className="text-right space-y-0.5">
                      <p className="font-medium text-foreground">{c.uses} use{c.uses !== 1 ? "s" : ""}</p>
                      <p className="text-success font-medium">{fmt.format(c.discount)} saved</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Modernized Row List */}
      <Card className="bg-background border border-border/60 rounded-xl shadow-sm overflow-hidden">
        <CardHeader className="pb-4 pt-5 px-6 border-b border-border/30 bg-muted/20">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium tracking-tight text-foreground">Recent Orders</CardTitle>
            </div>
            <Link href="/admin/orders" className="text-xs font-medium text-primary hover:underline flex items-center gap-1 group">
              View all <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-2 p-6">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 bg-muted/40 animate-pulse rounded-xl" />)}</div>
          ) : (
            <div className="divide-y divide-border/40">
              {(data?.recentOrders ?? []).map((o) => (
                <div key={o.id} className="flex items-center justify-between px-6 py-4 text-sm hover:bg-muted/30 transition-all duration-150 group">
                  <div className="min-w-0 flex items-center gap-4">
                    <Link href={`/admin/orders/${o.id}`} className="font-mono text-xs font-medium text-primary bg-primary/5 px-2.5 py-1 rounded-md border border-primary/10 hover:bg-primary hover:text-primary-foreground transition-colors shrink-0">
                      {o.orderNumber}
                    </Link>
                    <div className="flex flex-col min-w-0">
                      <span className="font-medium text-foreground truncate text-xs sm:text-sm">{o.customer}</span>
                      <span className="text-[11px] text-muted-foreground truncate max-w-[180px] sm:hidden block">{o.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 ml-4">
                    <div className="scale-95 origin-right">
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <span className="font-medium tabular-nums text-sm text-foreground text-right min-w-[70px]">{fmt.format(o.total)}</span>
                    <span className="text-xs font-medium text-muted-foreground hidden md:block w-20 text-right">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}