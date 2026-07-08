"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import Container from "@/components/layout/Container";
import OrderCard from "@/components/orders/OrderCard";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Orders" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

interface OrderRow {
  id: string;
  orderNumber: string;
  status: string;
  total: unknown;
  createdAt: string;
  trackingNumber: string | null;
  items: { quantity: number; product: { name: string; images: { url: string; isPrimary: boolean }[] } }[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status !== "ALL") params.set("status", status);
    try {
      const res = await fetch(`/api/account/orders?${params}`);
      const data = await res.json() as {
        success: boolean;
        data: { orders: OrderRow[]; total: number; pages: number };
        error?: string;
      };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load orders");
      setOrders(data.data.orders);
      setTotal(data.data.total);
      setPages(data.data.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => { void fetch_(); }, [fetch_]);

  return (
    <Container className="py-8 max-w-3xl">
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-normal text-foreground">My Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">{total > 0 ? `${total} order${total !== 1 ? "s" : ""}` : "Your order history"}</p>
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="h-9 w-44 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-4 text-center">
          <Package className="h-12 w-12 text-muted-foreground/40" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">No orders yet</p>
            <p className="text-sm text-muted-foreground">Once you place an order, it will appear here.</p>
          </div>
          <Button asChild><Link href="/">Start Shopping</Link></Button>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={{ ...order, createdAt: new Date(order.createdAt) }} />
          ))}
        </div>
      )}

      {pages > 1 && !loading && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}
    </Container>
  );
}
