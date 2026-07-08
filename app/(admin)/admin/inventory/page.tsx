"use client";

import { useState, useEffect, useCallback } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Container from "@/components/layout/Container";
import InventoryTable from "@/components/inventory/InventoryTable";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import type { InventoryRow } from "@/services/inventory.service";

export default function AdminInventoryPage() {
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInventory = useCallback(async (lowOnly: boolean) => {
    setLoading(true);
    setError("");
    try {
      const url = `/api/admin/inventory?limit=500${lowOnly ? "&lowStockOnly=true" : ""}`;
      const res = await fetch(url);
      const data = await res.json() as { success: boolean; data: InventoryRow[]; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load inventory");
      setRows(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchInventory(lowStockOnly); }, [fetchInventory, lowStockOnly]);

  function handleToggleLowStock(v: boolean) {
    setLowStockOnly(v);
  }

  return (
    <Container className="py-8">
      <PageHeader
        title="Inventory"
        description="Monitor stock levels, adjust quantities, and track changes with audit logs."
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <InventoryTable
          rows={rows}
          lowStockOnly={lowStockOnly}
          onToggleLowStock={handleToggleLowStock}
        />
      )}
    </Container>
  );
}
