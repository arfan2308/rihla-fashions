"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Users, Mail, Phone, ShoppingBag, CheckCircle2, XCircle } from "lucide-react";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/input";
import LoadingSpinner from "@/components/common/LoadingSpinner";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  googleId: string | null;
  _count: { orders: number };
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export default function AdminCustomersClient() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async (q: string, p: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: "20" });
      if (q) params.set("search", q);
      const res = await fetch(`/api/admin/customers?${params}`);
      const data = await res.json() as { success: boolean; data?: { customers: Customer[]; pagination: PaginationMeta } };
      if (data.success && data.data) {
        setCustomers(data.data.customers);
        setPagination(data.data.pagination);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchCustomers(search, page);
    }, 300);
    return () => clearTimeout(t);
  }, [search, page, fetchCustomers]);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    setPage(1);
  }

  return (
    <Container className="py-6 max-w-6xl mx-auto">
      {/* Corporate Structural Page Header */}
      <div className="border-b border-border pb-5 mb-5">
        <PageHeader title="Customers Workspace" description="Audit user registry indices, tracking access pipelines, and buyer histories." />
      </div>

      {/* Control Console Search Block */}
      <div className="mb-5 bg-background border border-border rounded-md p-3 shadow-sm flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            className="pl-9 h-9 text-xs text-foreground border-border placeholder:text-muted-foreground hover:border-foreground/20 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
            placeholder="Search indexing nodes via account name, email handle, or phone sequence…"
            value={search}
            onChange={handleSearch}
          />
        </div>
        <div className="text-[10px] font-mono font-medium tracking-wider text-muted-foreground uppercase hidden sm:block">
          Directory Registry Engine
        </div>
      </div>

      {/* Main Execution Output Screen Frame */}
      {loading ? (
        <div className="flex flex-col justify-center items-center py-24 gap-3 bg-background border border-border rounded-md shadow-sm">
          <LoadingSpinner size="lg" />
          <p className="text-[11px] font-medium text-muted-foreground tracking-wide font-mono uppercase animate-pulse">Syncing User Repositories...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-20 px-4 max-w-sm mx-auto bg-background border border-border rounded-md shadow-sm">
          <div className="h-10 w-10 bg-muted text-muted-foreground border border-border rounded-md flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Users className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-medium text-foreground tracking-tight mb-1">No Accounts Indexed</h3>
          <p className="text-xs font-medium text-muted-foreground leading-relaxed">No direct registry profile matching query parameters is currently available on this node block.</p>
        </div>
      ) : (
        <>
          {/* High-Contrast Corporate Data Grid Matrix */}
          <div className="rounded-md border border-border bg-background shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-soft border-b border-border font-medium text-foreground tracking-tight select-none">
                  <th className="px-4 py-3 font-medium">Profile Identity</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Contact Pipeline</th>
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Auth Method</th>
                  <th className="px-4 py-3 font-medium text-right">Order Activity</th>
                  <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">System Clearance</th>
                  <th className="px-4 py-3 w-16" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-soft/50 transition-colors group">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-foreground text-sm tracking-tight">{c.name}</div>
                      <div className="text-[11px] font-mono text-muted-foreground font-medium mt-0.5">
                        Registered: {new Date(c.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 hidden md:table-cell vertical-align-middle">
                      <div className="flex items-center gap-2 text-foreground font-medium">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate max-w-[190px] font-mono text-[11px]">{c.email}</span>
                      </div>
                      {c.phone && (
                        <div className="flex items-center gap-2 text-muted-foreground font-medium mt-1">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span className="font-mono text-[11px]">{c.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 hidden lg:table-cell">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium tracking-wide border ${
                        c.googleId 
                          ? "bg-info/10 border-info/30 text-info" 
                          : "bg-muted border-border text-muted-foreground"
                      }`}>
                        {c.googleId ? "Google OAuth" : "Native Credential"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-medium">
                      <div className="flex items-center justify-end gap-1.5">
                        <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="font-mono font-medium text-foreground text-sm">{c._count.orders}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center hidden sm:table-cell">
                      {c.isActive ? (
                        <div className="inline-flex items-center gap-1 text-success font-medium bg-success/10 border border-success/30 rounded px-1.5 py-0.5 tracking-wide text-[10px] uppercase font-mono">
                          <CheckCircle2 className="h-3 w-3 text-success" /> Active Verified
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 text-destructive font-medium bg-destructive/10 border border-destructive/30 rounded px-1.5 py-0.5 tracking-wide text-[10px] uppercase font-mono">
                          <XCircle className="h-3 w-3 text-destructive" /> Terminated
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Link
                        href={`/admin/customers/${c.id}`}
                        className="inline-flex items-center justify-center h-7 px-3 text-xs font-medium bg-background border border-border hover:border-foreground/20 text-muted-foreground hover:text-foreground rounded shadow-sm transition-all cursor-pointer"
                      >
                        View Profile
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Premium Pagination Control Dock Container */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-4 bg-background border border-border rounded-md p-3 shadow-sm text-xs font-medium text-muted-foreground">
              <div className="flex items-center gap-1">
                Total Tracked Framework Allocation: <span className="text-foreground font-mono font-medium bg-muted border border-border rounded px-1.5 py-0.5 ml-0.5">{pagination.total} consumers</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="h-8 border-border text-muted-foreground hover:bg-soft disabled:opacity-40 font-medium px-3 text-xs rounded-md border shadow-sm transition-all cursor-pointer"
                >
                  Previous
                </button>
                <span className="px-2.5 py-1 text-xs font-mono font-medium text-foreground border border-border rounded bg-background shadow-sm">
                  Page {page} <span className="text-muted-foreground/40 font-sans mx-0.5">/</span> {pagination.pages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                  disabled={page === pagination.pages}
                  className="h-8 border-border text-muted-foreground hover:bg-soft disabled:opacity-40 font-medium px-3 text-xs rounded-md border shadow-sm transition-all cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </Container>
  );
}