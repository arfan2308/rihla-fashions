"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminTable, { type AdminTableColumn, type AdminTableAction } from "@/components/admin/AdminTable";
import Badge from "@/components/common/Badge";
import { Button } from "@/components/ui/button";
import Modal from "@/components/common/Modal";
import { notify } from "@/components/common/Toast";
import { formatDate } from "@/lib/utils";
import { Pencil, Trash2, ExternalLink, CornerDownRight, Layers, AlertCircle } from "lucide-react";

interface FlatCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  _count: { products: number };
}

interface AdminCategoryTableProps {
  categories: FlatCategory[];
}

export default function AdminCategoryTable({ categories }: AdminCategoryTableProps) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<FlatCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const parentMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const columns: AdminTableColumn<FlatCategory>[] = [
    {
      key: "name",
      header: "Category Hierarchy",
      sortable: true,
      render: (row) => (
        <div className="flex flex-col gap-1 py-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground text-sm tracking-tight">{row.name}</span>
          </div>
          {row.parentId && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground/80 font-medium ml-0.5">
              <CornerDownRight className="h-3 w-3 text-muted-foreground/50 shrink-0" />
              <span>Subcategory of <strong className="text-foreground/70 font-semibold">{parentMap[row.parentId] ?? "—"}</strong></span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: "slug",
      header: "URL Handle / Slug",
      render: (row) => (
        <div className="flex items-center">
          <span className="font-mono text-xs text-muted-foreground/80 bg-muted/40 border border-border/30 px-2 py-0.5 rounded-md max-w-[180px] truncate">
            {row.slug}
          </span>
        </div>
      ),
    },
    {
      key: "products",
      header: "Products Linked",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-muted-foreground/40" />
          <span className="text-sm font-semibold tabular-nums text-foreground">{row._count.products}</span>
        </div>
      ),
    },
    {
      key: "sortOrder",
      header: "Position",
      sortable: true,
      render: (row) => (
        <span className="text-xs font-medium tabular-nums text-muted-foreground/90 bg-muted/60 px-2 py-0.5 rounded border border-border/20">
          Index {row.sortOrder}
        </span>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      sortable: true,
      render: (row) => (
        <Badge 
          variant={row.isActive ? "success" : "muted"} 
          dot
          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
            row.isActive 
              ? "bg-success/10 text-success border border-success/20"
              : "bg-muted text-muted-foreground border border-border/40"
          }`}
        >
          {row.isActive ? "Active" : "Archived"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      header: "Date Enrolled",
      sortable: true,
      render: (row) => (
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
  ];

  const actions: AdminTableAction<FlatCategory>[] = [
    {
      label: "Edit",
      icon: Pencil,
      onClick: (row) => router.push(`/admin/categories/${row.id}/edit`),
    },
    {
      label: "View Live",
      icon: ExternalLink,
      onClick: (row) => window.open(`/category/${row.slug}`, "_blank"),
    },
    {
      label: "Delete",
      icon: Trash2,
      variant: "destructive",
      onClick: (row) => setDeleteTarget(row),
    },
  ];

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) {
        notify.error(data.error ?? "Failed to delete category");
        return;
      }
      notify.success("Category deleted");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      notify.error("Something went wrong");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="w-full relative [&_input]:h-10 [&_input]:rounded-xl [&_input]:border-border/60 [&_input]:pl-10 [&_input]:focus-visible:ring-1 [&_input]:focus-visible:ring-primary [&_input]:focus-visible:border-primary">
        <AdminTable
          columns={columns}
          data={categories}
          searchPlaceholder="Filter categories by name or system slug..."
          searchKeys={["name", "slug"]}
          emptyTitle="No Categories configured"
          emptyDescription="Deploy strategic category tiers to structure your customer discovery flow."
          actions={actions}
        />
      </div>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        description=""
        footer={
          <div className="flex gap-2.5 justify-end w-full pt-2 border-t border-border/40">
            <Button 
              variant="outline" 
              onClick={() => setDeleteTarget(null)} 
              disabled={deleting}
              className="rounded-xl border-border/80 text-xs font-medium uppercase tracking-wider h-10 px-4"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete} 
              disabled={deleting}
              className="rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground text-xs font-medium uppercase tracking-wider h-10 px-5 shadow-sm active:scale-95 transition-all"
            >
              {deleting ? "Purging..." : "Confirm Delete"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 py-1">
          <p className="text-sm font-medium text-foreground/90">
            Are you sure you want to completely remove the <strong className="font-semibold text-foreground">&quot;{deleteTarget?.name}&quot;</strong> taxonomy tier? This process cannot be reversed.
          </p>
          
          {deleteTarget?._count.products ? (
            <div className="flex gap-3 p-3.5 bg-error/10 border border-error/20 rounded-xl text-error">
              <AlertCircle className="h-5 w-5 shrink-0 text-error mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider">Deletion Blocked</p>
                <p className="text-xs font-medium leading-relaxed text-error/80">
                  This entity currently acts as a parent partition for <strong className="font-semibold">{deleteTarget._count.products} functional product models</strong>. You must relocate or clear dependencies before executing this operation.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex gap-3 p-3.5 bg-warning/10 border border-warning/20 rounded-xl text-warning-foreground">
              <AlertCircle className="h-5 w-5 shrink-0 text-warning-foreground mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider">System Safety Check</p>
                <p className="text-xs font-medium leading-relaxed text-warning-foreground/80">
                  No downstream product listings were found connected to this category structure. Proceeding will disconnect subcategories if any exist.
                </p>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}