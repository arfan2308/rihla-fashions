"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";

export interface SearchProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  images: { url: string; alt?: string | null; isPrimary?: boolean }[];
  category?: { name: string } | null;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
}

interface UseSearchInput {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: number;
}

interface UseSearchResult {
  results: SearchProduct[];
  total: number;
  totalPages: number;
  loading: boolean;
  error: string;
}

export function useSearch({
  q,
  category,
  minPrice,
  maxPrice,
  sort,
  page,
}: UseSearchInput): UseSearchResult {
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const debouncedQ = useDebounce(q, 400);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQ) params.set("q", debouncedQ);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));

    setLoading(true);
    setError("");

    const controller = new AbortController();

    fetch(`/api/search?${params.toString()}`, { signal: controller.signal })
      .then((r) => r.json() as Promise<{ success: boolean; data: SearchProduct[]; total: number; totalPages: number; error?: string }>)
      .then((data) => {
        if (data.success) {
          setResults(data.data);
          setTotal(data.total);
          setTotalPages(data.totalPages);
        } else {
          setError(data.error ?? "Search failed");
        }
      })
      .catch((err: Error) => {
        if (err.name !== "AbortError") setError(err.message ?? "Search failed");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [debouncedQ, category, minPrice, maxPrice, sort, page]);

  return { results, total, totalPages, loading, error };
}
