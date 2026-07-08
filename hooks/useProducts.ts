"use client";

import { useEffect, useState, useCallback } from "react";

interface ProductSummary {
  id: string; name: string; slug: string;
  price: number; salePrice: number | null;
  status: string; isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean;
  category: { name: string; slug: string };
  images: { url: string; isPrimary: boolean }[];
  variants: { id: string }[];
}

interface ProductFilters {
  category?: string; q?: string; sort?: string;
  minPrice?: number; maxPrice?: number; page?: number; limit?: number;
}

interface ProductsResult {
  data: ProductSummary[]; total: number; page: number; totalPages: number;
}

export function useProducts(filters: ProductFilters = {}) {
  const [result, setResult] = useState<ProductsResult>({ data: [], total: 0, page: 1, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.set("category", filters.category);
      if (filters.q) params.set("q", filters.q);
      if (filters.sort) params.set("sort", filters.sort);
      if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
      if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
      if (filters.page) params.set("page", String(filters.page));
      if (filters.limit) params.set("limit", String(filters.limit));
      const res = await fetch(`/api/products?${params}`);
      const json = await res.json() as { success: boolean } & ProductsResult;
      if (!res.ok || !json.success) throw new Error("Failed to load");
      setResult({ data: json.data, total: json.total, page: json.page, totalPages: json.totalPages });
    } catch (e) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setLoading(false); }
  }, [filters.category, filters.q, filters.sort, filters.minPrice, filters.maxPrice, filters.page, filters.limit]);

  useEffect(() => { void fetch_(); }, [fetch_]);
  return { ...result, loading, error, refetch: fetch_ };
}
