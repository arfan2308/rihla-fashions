"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, ArrowUp, ArrowDown, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  badge: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  type: string;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export default function AdminBannersClient() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/banners");
      const json = await res.json() as { success: boolean; data: Banner[] };
      if (json.success) setBanners(json.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function toggleActive(banner: Banner) {
    setSaving(banner.id);
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !banner.isActive }),
      });
      if (res.ok) setBanners((prev) => prev.map((b) => b.id === banner.id ? { ...b, isActive: !b.isActive } : b));
    } finally {
      setSaving(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this banner permanently?")) return;
    setSaving(id);
    try {
      await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
      setBanners((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setSaving(null);
    }
  }

  async function moveOrder(id: string, direction: "up" | "down") {
    const idx = banners.findIndex((b) => b.id === id);
    if (idx < 0) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= banners.length) return;

    const updated = [...banners];
    [updated[idx], updated[swapIdx]] = [updated[swapIdx], updated[idx]];
    const reordered = updated.map((b, i) => ({ ...b, sortOrder: i }));
    setBanners(reordered);

    setSaving(id);
    try {
      await fetch("/api/admin/banners/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: reordered.map((b) => ({ id: b.id, sortOrder: b.sortOrder })) }),
      });
    } finally {
      setSaving(null);
    }
  }

  function formatDate(val: string | null) {
    if (!val) return "—";
    return new Date(val).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-normal text-foreground">Banner Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {banners.length} banner{banners.length !== 1 ? "s" : ""} • Drag order controls live on the left
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={cn("h-4 w-4 mr-1.5", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/banners/create">
              <Plus className="h-4 w-4 mr-1.5" /> Create Banner
            </Link>
          </Button>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading banners…</div>
      ) : banners.length === 0 ? (
        <div className="border border-dashed rounded-lg py-20 text-center">
          <p className="text-muted-foreground text-sm mb-4">No banners yet.</p>
          <Button asChild size="sm">
            <Link href="/admin/banners/create"><Plus className="h-4 w-4 mr-1.5" /> Create First Banner</Link>
          </Button>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-3 font-medium text-muted-foreground w-10">Order</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Preview</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Banner</th>
                <th className="text-left p-3 font-medium text-muted-foreground hidden md:table-cell">Schedule</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {banners.map((banner, idx) => (
                <tr key={banner.id} className={cn("hover:bg-muted/30 transition-colors", saving === banner.id && "opacity-50")}>
                  {/* Order controls */}
                  <td className="p-3">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveOrder(banner.id, "up")} disabled={idx === 0 || !!saving} className="hover:bg-muted rounded p-0.5 disabled:opacity-30" aria-label="Move up">
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button onClick={() => moveOrder(banner.id, "down")} disabled={idx === banners.length - 1 || !!saving} className="hover:bg-muted rounded p-0.5 disabled:opacity-30" aria-label="Move down">
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </td>

                  {/* Thumbnail */}
                  <td className="p-3">
                    <div className="relative w-24 h-12 rounded overflow-hidden bg-muted shrink-0">
                      <Image src={banner.imageUrl} alt={banner.title ?? "Banner"} fill className="object-cover" sizes="96px" />
                    </div>
                  </td>

                  {/* Info */}
                  <td className="p-3">
                    <p className="font-medium text-foreground truncate max-w-[200px]">
                      {banner.title ?? <span className="italic text-muted-foreground">No title</span>}
                    </p>
                    {banner.badge && (
                      <span className="text-xs text-warning-foreground bg-warning/10 border border-warning/20 px-1.5 py-0.5 rounded mt-1 inline-block">
                        {banner.badge}
                      </span>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5 capitalize">{banner.type}</p>
                  </td>

                  {/* Schedule */}
                  <td className="p-3 hidden md:table-cell text-xs text-muted-foreground">
                    <div>Start: {formatDate(banner.startsAt)}</div>
                    <div>End: {formatDate(banner.expiresAt)}</div>
                  </td>

                  {/* Status toggle */}
                  <td className="p-3">
                    <button
                      onClick={() => toggleActive(banner)}
                      disabled={!!saving}
                      className="flex items-center gap-1.5 text-xs font-medium"
                      aria-label={banner.isActive ? "Deactivate" : "Activate"}
                    >
                      {banner.isActive
                        ? <ToggleRight className="h-5 w-5 text-success" />
                        : <ToggleLeft className="h-5 w-5 text-muted-foreground" />}
                      <span className={banner.isActive ? "text-success" : "text-muted-foreground"}>
                        {banner.isActive ? "Active" : "Inactive"}
                      </span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                        <Link href={`/admin/banners/${banner.id}/edit`} aria-label="Edit banner">
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(banner.id)}
                        disabled={!!saving}
                        aria-label="Delete banner"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
