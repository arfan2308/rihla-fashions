"use client";

import { useState, useMemo } from "react";

interface Variant {
  id: string; sku: string;
  attributes: Record<string, string>;
  price: number | null; salePrice: number | null;
  stockQuantity: number; reservedQuantity: number;
  lowStockThreshold: number; isActive: boolean;
}

export function useVariantSelection(variants: Variant[], basePrice: number, baseSalePrice: number | null) {
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const first = variants.find((v) => v.isActive && v.stockQuantity > v.reservedQuantity);
    return first?.id ?? null;
  });

  const selected = useMemo(() => variants.find((v) => v.id === selectedId) ?? null, [variants, selectedId]);

  const effectivePrice = selected?.price ?? basePrice;
  const effectiveSalePrice = selected?.salePrice ?? baseSalePrice;
  const available = selected ? selected.stockQuantity - selected.reservedQuantity : 0;
  const inStock = available > 0;
  const isLowStock = inStock && available <= (selected?.lowStockThreshold ?? 5);

  return {
    selectedId, setSelectedId,
    selected, effectivePrice, effectiveSalePrice,
    available, inStock, isLowStock,
  };
}
