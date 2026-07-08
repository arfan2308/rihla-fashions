"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Badge from "@/components/common/Badge";
import { Button } from "@/components/ui/button";
import Modal from "@/components/common/Modal";
import { notify } from "@/components/common/Toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Pencil, Trash2, Copy, ExternalLink, AlertTriangle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export interface ProductVariantRow {
  rowId: string;
  isFirstVariant?: boolean;
  productId: string;
  productName: string;
  productSlug: string;
  productStatus: "DRAFT" | "ACTIVE" | "ARCHIVED";
  productCategory: string;
  productPrice: number;
  productSalePrice: number | null;
  createdAt: Date;
  imageUrl: string | null;
  variantId: string | null;
  variantSku: string;
  variantAttributes: Record<string, string>;
  variantStock: number;
  variantReserved: number;
  variantThreshold: number;
  variantPrice: number | null;
  variantActive: boolean;
}

const statusVariant: Record<string, "success" | "warning" | "muted"> = {
  ACTIVE: "success", DRAFT: "warning", ARCHIVED: "muted",
};

function StockCell({ stock, reserved, threshold }: { stock: number; reserved: number; threshold: number }) {
  const available = Math.max(0, stock - reserved);
  if (stock === 0) return (
    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-error/10 border border-error/20 text-xs font-semibold text-error">
      <AlertTriangle className="h-3 w-3 stroke-[2.5]" /> Out of stock
    </div>
  );
  if (stock <= threshold) return (
    <div className="space-y-0.5">
      <p className="text-sm font-semibold tabular-nums text-warning-foreground">{stock}</p>
      <p className="text-[10px] font-medium text-warning-foreground/80">Low stock · {available} available</p>
    </div>
  );
  return (
    <div className="space-y-0.5">
      <p className="text-sm font-semibold tabular-nums text-foreground">{stock}</p>
      <p className="text-[10px] font-medium text-muted-foreground">{available} available</p>
    </div>
  );
}

interface AdminProductTableProps { rows: ProductVariantRow[]; }

export default function AdminProductTable({ rows }: AdminProductTableProps) {
  const router = useRouter();
  const [archiveTarget, setArchiveTarget] = useState<{ productId: string; productName: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? rows.filter((r) => {
        const q = search.toLowerCase();
        return (
          r.productName.toLowerCase().includes(q) ||
          r.variantSku.toLowerCase().includes(q) ||
          r.productCategory.toLowerCase().includes(q) ||
          Object.values(r.variantAttributes).some((v) => v.toLowerCase().includes(q))
        );
      })
    : rows;

  async function duplicate(productId: string) {
    const res = await fetch(`/api/admin/products/${productId}/duplicate`, { method: "POST" });
    const data = await res.json() as { success: boolean; data?: { id: string } };
    if (data.success && data.data) {
      notify.success("Product duplicated");
      router.push(`/admin/products/${data.data.id}/edit`);
      router.refresh();
    } else notify.error("Duplicate failed");
  }

  async function handleArchive() {
    if (!archiveTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${archiveTarget.productId}`, { method: "DELETE" });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) { notify.error(data.error ?? "Failed"); return; }
      notify.success("Product archived");
      setArchiveTarget(null);
      router.refresh();
    } catch { notify.error("Something went wrong"); }
    finally { setDeleting(false); }
  }

  return (
    <>
      {/* Premium Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5 p-1 bg-background">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, SKUs, or variants..."
            className="pl-9 h-9 text-sm text-foreground border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm transition-all"
          />
        </div>
      
      </div>

      {/* Enterprise Data Table Card Container */}
      <div className="bg-background rounded-lg border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-soft/70 border-b border-border">
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">Product Info</th>
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">Variant Attributes</th>
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">SKU</th>
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">Inventory</th>
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">Price Mapping</th>
                <th className="px-5 py-3 text-left font-medium text-foreground/80 text-xs uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-right font-medium text-foreground/80 text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center text-sm text-muted-foreground font-medium">
                    {search ? `No product records matched "${search}"` : "No products available in this store directory yet."}
                  </td>
                </tr>
              )}
              {filtered.map((row, idx) => {
                const effectivePrice = row.variantPrice ?? row.productPrice;
                const effectiveSale = row.productSalePrice;
                const hasSale = effectiveSale != null && effectiveSale < effectivePrice;

                const prevRow = filtered[idx - 1];
                const isNewProduct = idx === 0 || prevRow?.productId !== row.productId;

                return (
                  <tr
                    key={row.rowId}
                    className={`group transition-colors ${
                      isNewProduct 
                        ? "bg-background hover:bg-soft/40" 
                        : "bg-soft/20 hover:bg-soft/60"
                    } ${isNewProduct && idx > 0 ? "border-t-2 border-border/70" : ""}`}
                  >
                    {/* Product Metadata Block */}
                    <td className="px-5 py-3.5 align-top max-w-xs">
                      {isNewProduct ? (
                        <div className="space-y-1">
                          <p className="font-semibold text-foreground tracking-tight line-clamp-2 leading-snug">{row.productName}</p>
                          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                            <span>{row.productCategory}</span>
                            <span className="text-border">•</span>
                            <span className="font-mono text-[11px] font-medium">{formatDate(row.createdAt)}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center h-full pt-1">
                          <span className="text-muted-foreground font-mono text-sm pl-2 select-none">└─</span>
                        </div>
                      )}
                    </td>

                    {/* Variant Specification Chips */}
                    <td className="px-5 py-3.5 align-top">
                      {Object.keys(row.variantAttributes).length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 max-w-xs">
                          {Object.entries(row.variantAttributes).map(([k, v]) => (
                            <span key={k} className="inline-flex items-center rounded-md bg-muted border border-border/80 px-2 py-0.5 text-xs font-medium text-foreground/80">
                              <span className="text-muted-foreground mr-1 font-medium">{k}:</span>{v}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">—</span>
                      )}
                    </td>

                    {/* Stock Keeping Unit */}
                    <td className="px-5 py-3.5 align-top font-mono text-xs font-medium text-foreground/80">
                      {row.variantSku || <span className="text-muted-foreground">—</span>}
                    </td>

                    {/* Stock Status Layout */}
                    <td className="px-5 py-3.5 align-top">
                      {row.variantId ? (
                        <StockCell stock={row.variantStock} reserved={row.variantReserved} threshold={row.variantThreshold} />
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">—</span>
                      )}
                    </td>

                    {/* Currency Grid pricing columns */}
                    <td className="px-5 py-3.5 align-top">
                      <div className="space-y-0.5 font-mono">
                        <p className={hasSale ? "text-xs line-through font-medium text-muted-foreground" : "text-sm font-semibold text-foreground"}>
                          {formatCurrency(effectivePrice)}
                        </p>
                        {hasSale && (
                          <p className="text-sm font-semibold text-primary">{formatCurrency(effectiveSale)}</p>
                        )}
                      </div>
                    </td>

                    {/* Status Tracker */}
                    <td className="px-5 py-3.5 align-top">
                      {isNewProduct && (
                        <div className="pt-0.5">
                          <Badge variant={statusVariant[row.productStatus] ?? "muted"} dot>
                            <span className="font-medium tracking-wider text-[11px]">{row.productStatus}</span>
                          </Badge>
                        </div>
                      )}
                    </td>

                    {/* Administrative Quick Action Controls */}
                    <td className="px-5 py-3.5 align-top text-right">
                      {isNewProduct && (
                        <div className="flex items-center justify-end gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md border border-transparent hover:border-border transition-all shadow-none"
                            title="Edit Product"
                            onClick={() => router.push(`/admin/products/${row.productId}/edit`)}
                          >
                            <Pencil className="h-3.5 w-3.5 stroke-[2]" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md border border-transparent hover:border-border transition-all shadow-none"
                            title="View on Storefront"
                            onClick={() => window.open(`/product/${row.productSlug}`, "_blank")}
                          >
                            <ExternalLink className="h-3.5 w-3.5 stroke-[2]" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-md border border-transparent hover:border-primary/20 transition-all shadow-none"
                            title="Duplicate Product Record"
                            onClick={() => duplicate(row.productId)}
                          >
                            <Copy className="h-3.5 w-3.5 stroke-[2]" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-md border border-transparent hover:border-destructive/20 transition-all shadow-none"
                            title="Archive Entry"
                            onClick={() => setArchiveTarget({ productId: row.productId, productName: row.productName })}
                          >
                            <Trash2 className="h-3.5 w-3.5 stroke-[2]" />
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer Summary Panel */}
        <div className="bg-soft px-5 py-2.5 border-t border-border flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Showing {filtered.length} variant configuration row{filtered.length !== 1 ? "s" : ""}
            {search && ` matching inquiry details for "${search}"`}
          </p>
        </div>
      </div>

      {/* Premium High-Contrast Confirmation Modal */}
      <Modal
        open={!!archiveTarget} 
        onClose={() => setArchiveTarget(null)}
        title="Archive Product"
        description={`Are you completely certain you want to archive "${archiveTarget?.productName}"? This process hides the catalog asset from customer browsing feeds but preserves administrative record histories safely.`}
        footer={
          <div className="flex gap-2 justify-end w-full pt-2">
            <Button 
              variant="outline" 
              onClick={() => setArchiveTarget(null)} 
              disabled={deleting}
              className="h-9 px-4 text-xs font-medium border-border text-muted-foreground hover:bg-soft rounded-md"
            >
              Cancel Action
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleArchive} 
              disabled={deleting}
              className="h-9 px-4 text-xs font-medium bg-destructive hover:bg-destructive/90 active:bg-destructive/80 text-destructive-foreground rounded-md shadow-sm border-none"
            >
              {deleting ? "Archiving Record..." : "Confirm Archive"}
            </Button>
          </div>
        }
      >
        <div className="my-2 p-3 bg-warning/10 border border-warning/20 text-warning-foreground rounded-md flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-warning-foreground shrink-0 mt-0.5 stroke-[2.5]" />
          <div className="space-y-0.5">
            <p className="text-xs font-medium">System Status Pipeline Warning</p>
            <p className="text-[11px] font-medium text-warning-foreground/80">The referenced inventory index mapping will change visibility states to ARCHIVED and turn invisible across customer channels automatically.</p>
          </div>
        </div>
      </Modal>
    </>
  );
}