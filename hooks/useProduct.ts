"use client";

import { useEffect, useState, useCallback } from "react";

interface ProductDetail {
  id: string; name: string; slug: string; description: string | null;
  price: number; salePrice: number | null;
  status: string; isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean;
  tags: string[];
  category: { id: string; name: string; slug: string };
  images: { id: string; url: string; alt?: string | null; isPrimary: boolean; sortOrder: number }[];
  variants: { id: string; sku: string; attributes: Record<string, string>; price: number | null; salePrice: number | null; stockQuantity: number; reservedQuantity: number; lowStockThreshold: number; isActive: boolean }[];
  seoTitle: string | null; metaDescription: string | null; canonicalUrl: string | null;
  _count: { reviews: number };
}

export function useProduct(slug: string) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/products/${slug}`);
      const data = await res.json() as { success: boolean; data?: ProductDetail; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Not found");
      setProduct(data.data ?? null);
    } catch (e) { setError(e instanceof Error ? e.message : "Error"); }
    finally { setLoading(false); }
  }, [slug]);

  useEffect(() => { void fetch_(); }, [fetch_]);
  return { product, loading, error, refetch: fetch_ };
}
