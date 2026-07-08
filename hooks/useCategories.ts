"use client";

import { useEffect, useState, useCallback } from "react";
import type { CategoryWithChildren } from "@/services/category.service";

interface UseCategoriesResult {
  categories: CategoryWithChildren[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/categories");
      const data = await res.json() as { success: boolean; data?: CategoryWithChildren[]; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to load categories");
      setCategories(data.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error loading categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetch_(); }, [fetch_]);

  return { categories, loading, error, refetch: fetch_ };
}
