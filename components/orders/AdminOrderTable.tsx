"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Download, Eye, Search, X, Calendar, Layers } from "lucide-react";
import AdminTable, { type AdminTableColumn, type AdminTableAction } from "@/components/admin/AdminTable";
import StatusUpdateDropdown from "./StatusUpdateDropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LoadingSpinner from "@/components/common/LoadingSpinner";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const ALL_STATUSES = ["PENDING","CONFIRMED","PROCESSING","SHIPPED","DELIVERED","CANCELLED","PAYMENT_FAILED","RETURNED"];

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  total: unknown;
  createdAt: string;
  trackingNumber: string | null;
  razorpayPaymentId: string | null;
  user: { name: string; email: string };
  _count: { items: number };
}

export default function AdminOrderTable() {
  const router = useRouter();
  const [rows, setRows] = useState<AdminOrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    if (status !== "ALL") params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    try {
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json() as { success: boolean; data: { orders: AdminOrderRow[]; total: number; pages: number } };
      if (data.success) {
        setRows(data.data.orders);
        setTotal(data.data.total);
        setPages(data.data.pages);
      }
    } finally {
      setLoading(false);
    }
  }, [page, search, status, dateFrom, dateTo]);

  useEffect(() => { void fetchOrders(); }, [fetchOrders]);

  function handleExport() {
    const params = new URLSearchParams();
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    window.location.href = `/api/admin/orders/export?${params}`;
  }

  const columns: AdminTableColumn<AdminOrderRow & { id: string }>[] = [
    {
      key: "orderNumber",
      header: "Order / Creation Date",
      sortable: true,
      render: (row) => (
        <div className="space-y-0.5 py-1">
          <Link href={`/admin/orders/${row.id}`} className="font-mono text-sm font-semibold hover:underline transition-all block text-primary">
            #{row.orderNumber}
          </Link>
          <p className="text-xs text-muted-foreground font-medium tracking-tight">
            {new Date(row.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
      ),
    },
    {
      key: "user",
      header: "Customer Identity",
      render: (row) => (
        <div className="space-y-0.5 py-1">
          <p className="text-sm font-semibold text-foreground tracking-tight">{row.user.name}</p>
          <p className="text-xs text-muted-foreground font-medium font-mono">{row.user.email}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Fulfillment Status",
      render: (row) => (
        <div className="py-0.5 max-w-[170px]">
          <StatusUpdateDropdown
            orderId={row.id}
            currentStatus={row.status}
            onUpdated={() => void fetchOrders()}
          />
        </div>
      ),
    },
    {
      key: "total",
      header: "Captured Financials",
      sortable: true,
      render: (row) => (
        <div className="space-y-0.5 py-1">
          <p className="text-sm font-semibold tabular-nums text-foreground tracking-tight">{fmt.format(Number(row.total))}</p>
          <p className="text-xs text-muted-foreground font-medium">{row._count.items} item{row._count.items !== 1 ? "s" : ""}</p>
        </div>
      ),
    },
    {
      key: "razorpayPaymentId",
      header: "Gateway Resolution",
      render: (row) => {
        const isPaid = !!row.razorpayPaymentId;
        const isFailed = row.status === "PAYMENT_FAILED";
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium tracking-wide shadow-sm border ${
            isPaid 
              ? "bg-success/10 border-success/30 text-success" 
              : isFailed 
              ? "bg-error/10 border-error/30 text-error" 
              : "bg-soft border-border text-muted-foreground"
          }`}>
            {isPaid ? "Paid Secured" : isFailed ? "Transaction Failed" : "Gateway Verification"}
          </span>
        );
      },
    },
  ];

  const actions: AdminTableAction<AdminOrderRow & { id: string }>[] = [
    {
      label: "View Details",
      icon: Eye,
      onClick: (row) => router.push(`/admin/orders/${row.id}`),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Premium Integrated Filter Control Console */}
      <div className="bg-background border border-border rounded-lg p-3.5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search catalog order sequence or customer metadata…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-9 pr-8 h-9 text-xs text-foreground border-border placeholder:text-muted-foreground/50 hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 hover:bg-muted rounded">
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          <div className="w-44">
            <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
              <SelectTrigger className="h-9 text-xs text-foreground border-border hover:border-foreground/30 focus:ring-1 focus:ring-primary focus:border-primary bg-background rounded-md font-medium shadow-sm">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent className="border-border">
                <SelectItem value="ALL" className="text-xs font-medium text-foreground focus:bg-muted">All Workflow Statuses</SelectItem>
                {ALL_STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs font-medium text-foreground focus:bg-muted">
                    {s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 bg-background border border-border rounded-md shadow-sm px-2 h-9">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <input 
              type="date" 
              value={dateFrom} 
              onChange={(e) => setDateFrom(e.target.value)} 
              className="h-full bg-transparent border-0 text-xs focus:ring-0 text-foreground font-medium font-mono outline-none cursor-pointer" 
            />
            <span className="text-border px-0.5 text-xs font-medium">→</span>
            <input 
              type="date" 
              value={dateTo} 
              onChange={(e) => setDateTo(e.target.value)} 
              className="h-full bg-transparent border-0 text-xs focus:ring-0 text-foreground font-medium font-mono outline-none cursor-pointer" 
            />
          </div>

          <Button 
            variant="outline" 
            size="sm" 
            className="h-9 gap-1.5 text-xs border-border text-muted-foreground hover:bg-soft hover:text-foreground font-medium px-3.5 rounded-md shadow-sm ml-auto cursor-pointer" 
            onClick={handleExport}
          >
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            Export CSV
          </Button>
        </div>

        {/* Dynamic Ledger Overview Context Summary */}
        <div className="flex items-center justify-between border-t border-border pt-2.5 px-0.5">
          <div className="text-[11px] font-medium text-muted-foreground tracking-tight">
            Query Matches: <span className="text-foreground font-mono font-semibold bg-muted border border-border rounded px-1.5 py-0.5 ml-1">{total} records</span>
          </div>
          <div className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase font-mono">
            Transaction Registry Block
          </div>
        </div>
      </div>

      {/* Main Corporate Table Box Frame */}
      <div className="bg-background rounded-lg border border-border shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 gap-3">
            <LoadingSpinner size="lg" />
            <p className="text-xs font-medium text-muted-foreground tracking-wide font-mono uppercase animate-pulse">Syncing Transaction Matrices...</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-16 px-4 max-w-sm mx-auto">
            <div className="h-10 w-10 bg-muted text-muted-foreground border border-border rounded-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground tracking-tight mb-1">No Orders Found</h3>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">No direct log entries found matching the active filter properties. Try adjusting your timeline boundaries.</p>
          </div>
        ) : (
          <AdminTable
            columns={columns}
            data={rows}
            actions={actions}
            searchPlaceholder=""
            emptyTitle="No orders found"
            emptyDescription="Try adjusting your filters"
            pageSize={20}
          />
        )}
      </div>

      {/* Premium Pagination Footer Interface Block */}
      {!loading && pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            disabled={page <= 1} 
            onClick={() => setPage((p) => p - 1)}
            className="h-8 border-border text-muted-foreground hover:bg-soft disabled:opacity-40 font-medium px-3 text-xs rounded-md shadow-sm cursor-pointer"
          >
            Previous
          </Button>
          <span className="text-xs font-mono font-medium text-muted-foreground bg-background border border-border px-2.5 py-1 rounded shadow-sm">
            Page {page} <span className="text-border font-sans mx-1">/</span> {pages}
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            disabled={page >= pages} 
            onClick={() => setPage((p) => p + 1)}
            className="h-8 border-border text-muted-foreground hover:bg-soft disabled:opacity-40 font-medium px-3 text-xs rounded-md shadow-sm cursor-pointer"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}