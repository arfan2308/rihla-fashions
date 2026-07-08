"use client";

import { useEffect, useState, useCallback } from "react";

interface CategoryDetail {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  parent: { id: string; name: string; slug: string } | null;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  _count: { products: number };
}

interface UseCategoryResult {
  category: CategoryDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCategory(slug: string): UseCategoryResult {
  const [category, setCategory] = useState<CategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/categories/${slug}`);
      const data = await res.json() as { success: boolean; data?: CategoryDetail; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Category not found");
      setCategory(data.data ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error loading category");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void fetch_(); }, [fetch_]);

  return { category, loading, error, refetch: fetch_ };
}
