"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminTable, { type AdminTableColumn } from "@/components/admin/AdminTable";
import LowStockBadge from "@/components/inventory/LowStockBadge";
import Modal from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/common/Toast";
import { formatDate } from "@/lib/utils";
import { Pencil, AlertTriangle, Layers2 } from "lucide-react";
import type { InventoryRow } from "@/services/inventory.service";

interface AdjustState {
  row: InventoryRow;
  quantity: string;
  reason: string;
  loading: boolean;
}

interface InventoryTableProps {
  rows: InventoryRow[];
  lowStockOnly: boolean;
  onToggleLowStock: (v: boolean) => void;
}

export default function InventoryTable({
  rows,
  lowStockOnly,
  onToggleLowStock,
}: InventoryTableProps) {
  const router = useRouter();
  const [adjust, setAdjust] = useState<AdjustState | null>(null);

  const openAdjust = useCallback((row: InventoryRow) => {
    setAdjust({ row, quantity: String(row.stockQuantity), reason: "", loading: false });
  }, []);

  async function handleAdjust() {
    if (!adjust) return;
    const qty = parseInt(adjust.quantity);
    if (isNaN(qty) || qty < 0) { notify.error("Enter a valid non-negative quantity"); return; }
    if (!adjust.reason.trim()) { notify.error("Reason is required"); return; }

    setAdjust((p) => p ? { ...p, loading: true } : null);
    try {
      const res = await fetch(`/api/admin/inventory/${adjust.row.variantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: qty, reason: adjust.reason.trim() }),
      });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Adjustment failed");
      notify.success(`Stock updated: ${adjust.row.sku} → ${qty}`);
      setAdjust(null);
      router.refresh();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to adjust stock");
      setAdjust((p) => p ? { ...p, loading: false } : null);
    }
  }

  function variantLabel(attrs: Record<string, string>): string {
    const entries = Object.entries(attrs);
    if (entries.length === 0) return "Default";
    return entries.map(([, v]) => v).join(" / ");
  }

  const columns: AdminTableColumn<InventoryRow>[] = [
    {
      key: "productName",
      header: "Product / SKU",
      sortable: true,
      render: (row) => (
        <div className="space-y-0.5 py-1">
          <p className="font-semibold text-foreground text-sm tracking-tight line-clamp-1">{row.productName}</p>
          <p className="text-xs text-muted-foreground font-mono font-medium tracking-wide">{row.sku}</p>
        </div>
      ),
    },
    {
      key: "attributes",
      header: "Variant Options",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 rounded border border-border bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80 shadow-sm">
          <Layers2 className="h-3 w-3 text-muted-foreground" />
          {variantLabel(row.attributes)}
        </span>
      ),
    },
    {
      key: "initialStock",
      header: "Initial",
      sortable: true,
      render: (row) => (
        <div className="text-sm font-medium tabular-nums text-muted-foreground">{row.initialStock}</div>
      ),
    },
    {
      key: "orderedQuantity",
      header: "Ordered",
      sortable: true,
      render: (row) => (
        <div className="text-sm font-medium tabular-nums text-foreground">{row.orderedQuantity}</div>
      ),
    },
    {
      key: "stockQuantity",
      header: "Remaining",
      sortable: true,
      render: (row) => (
        <div className="text-sm font-semibold tabular-nums text-foreground">{row.stockQuantity}</div>
      ),
    },
    {
      key: "reservedQuantity",
      header: "Reserved",
      sortable: true,
      render: (row) => (
        <div className="text-sm font-medium tabular-nums text-muted-foreground/70">{row.reservedQuantity}</div>
      ),
    },
    {
      key: "availableQuantity",
      header: "Available",
      render: (row) => (
        <div className="text-sm font-semibold tabular-nums text-foreground border-l-2 border-border pl-3">{row.availableQuantity}</div>
      ),
    },
    {
      key: "isLowStock",
      header: "Alert Monitor",
      render: (row) => (
        <div className="inline-flex py-0.5">
          <LowStockBadge
            stockQuantity={row.stockQuantity}
            threshold={row.lowStockThreshold}
          />
        </div>
      ),
    },
    {
      key: "lastUpdatedBy",
      header: "Audit Timeline",
      render: (row) => (
        <div className="text-xs space-y-0.5 font-medium">
          <p className="text-foreground font-medium">{row.lastUpdatedBy ?? "—"}</p>
          <p className="text-muted-foreground font-mono text-[11px]">{formatDate(row.updatedAt)}</p>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Search & Filtering Control Segment */}
      <div className="flex items-center justify-between gap-4 mb-5 bg-background border border-border rounded-lg p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLowStock(!lowStockOnly)}
            className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer shadow-sm ${
              lowStockOnly
                ? "bg-warning/10 border-warning/40 text-warning-foreground hover:bg-warning/20"
                : "bg-background border-border text-muted-foreground hover:bg-soft hover:text-foreground"
            }`}
          >
            <AlertTriangle className={`h-3.5 w-3.5 ${lowStockOnly ? "text-primary" : "text-muted-foreground"}`} />
            {lowStockOnly ? "Showing Stock Exceptions Only" : "Filter Stock Exceptions"}
          </button>
        </div>
        <div className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase font-mono">
          Catalog Engine Active
        </div>
      </div>

      {/* Primary Corporate Matrix Framework */}
      <div className="bg-background rounded-lg border border-border shadow-sm overflow-hidden">
        {rows.length === 0 ? (
          <div className="text-center py-16 px-4 max-w-sm mx-auto">
            <div className="h-10 w-10 bg-muted text-muted-foreground border border-border rounded-lg flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Layers2 className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground tracking-tight mb-1">No Inventory Allocations Found</h3>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">There are currently no catalog variant records mapped to this system stream directory block.</p>
          </div>
        ) : (
          <AdminTable
            columns={columns}
            data={rows.map((r) => ({ ...r, id: r.variantId }))}
            searchPlaceholder="Search system SKU registries or product variants…"
            searchKeys={["productName", "sku"] as (keyof (InventoryRow & { id: string }))[]}
            pageSize={20}
            actions={[
              {
                label: "Adjust Matrix",
                icon: Pencil,
                onClick: (row) => openAdjust({ ...row, variantId: row.id }),
              },
            ]}
          />
        )}
      </div>

      {/* Audit Adjustment Workspace Modal */}
      <Modal
        open={!!adjust}
        onClose={() => { if (!adjust?.loading) setAdjust(null); }}
        title={`Stock Adjustment Ledger — ${adjust?.row.sku ?? ""}`}
      >
        <div className="space-y-5 pt-1">
          {/* Detailed Real-Time Registry Allocation Status Card */}
          <div className="rounded-md border border-border bg-soft p-4 shadow-sm">
            <div className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase font-mono mb-2.5 border-b border-border pb-1.5">
              Current Allocation Ledger
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs font-medium text-foreground/80">
              <div className="flex justify-between border-b border-border/60 pb-1">
                <span className="text-muted-foreground">Initial Framework:</span> 
                <span className="font-mono font-semibold text-foreground">{adjust?.row.initialStock}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-1">
                <span className="text-muted-foreground">Ordered Volume:</span> 
                <span className="font-mono font-semibold text-foreground">{adjust?.row.orderedQuantity}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-1">
                <span className="text-muted-foreground">Warehouse Remaining:</span> 
                <span className="font-mono font-semibold text-foreground">{adjust?.row.stockQuantity}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-1">
                <span className="text-muted-foreground">Cart/Checkout Reserved:</span> 
                <span className="font-mono font-semibold text-muted-foreground/70">{adjust?.row.reservedQuantity}</span>
              </div>
              <div className="flex justify-between col-span-2 pt-1">
                <span className="font-semibold text-foreground">Total Net Market Available:</span> 
                <span className="font-mono font-semibold text-sm text-primary">{adjust?.row.availableQuantity}</span>
              </div>
            </div>
          </div>

          {/* Form Ledger Configuration Fields */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="inv-qty" className="text-xs font-medium text-foreground">
                Absolute System Volume Count <span className="font-medium text-primary">*</span>
              </Label>
              <Input
                id="inv-qty"
                type="number"
                min={0}
                value={adjust?.quantity ?? ""}
                onChange={(e) => setAdjust((p) => p ? { ...p, quantity: e.target.value } : null)}
                placeholder="Enter verified real quantity ledger counts"
                className="h-9 text-foreground placeholder:text-muted-foreground/50 font-mono border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm transition-all"
                disabled={adjust?.loading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inv-reason" className="text-xs font-medium text-foreground">
                Audit Variance Reason Narrative <span className="font-medium text-primary">*</span>
              </Label>
              <Input
                id="inv-reason"
                value={adjust?.reason ?? ""}
                onChange={(e) => setAdjust((p) => p ? { ...p, reason: e.target.value } : null)}
                placeholder="e.g. Restocked from supplier, Damage write-off, Cycle count audit"
                maxLength={500}
                className="h-9 text-foreground placeholder:text-muted-foreground/50 text-xs border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm transition-all"
                disabled={adjust?.loading}
              />
            </div>
          </div>

          {/* Action Panel Section */}
          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setAdjust(null)}
              disabled={adjust?.loading}
              className="h-9 border-border text-muted-foreground hover:bg-soft hover:text-foreground font-medium px-4 text-xs rounded-md shadow-sm cursor-pointer"
            >
              Cancel Update
            </Button>
            <Button 
              onClick={handleAdjust} 
              disabled={adjust?.loading}
              className="h-9 text-background font-medium px-4 text-xs rounded-md shadow-sm cursor-pointer transition-all hover:opacity-95 bg-foreground"
            >
              {adjust?.loading ? "Committing Ledger..." : "Commit Stock Variance"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}