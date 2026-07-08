"use client";

import { useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

export function useFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1") || 1);

  const buildUrl = useCallback(
    (overrides: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(overrides)) {
        if (v) {
          params.set(k, v);
        } else {
          params.delete(k);
        }
      }
      return `${pathname}?${params.toString()}`;
    },
    [searchParams, pathname]
  );

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      if (key !== "page") params.delete("page");
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  const setPage = useCallback(
    (p: number) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("page", String(p));
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  const reset = useCallback(() => {
    router.push(pathname);
  }, [router, pathname]);

  const activeFilters: ActiveFilter[] = [
    ...(category ? [{ key: "category", label: "Category", value: category }] : []),
    ...(minPrice ? [{ key: "minPrice", label: `Min ₹${minPrice}`, value: minPrice }] : []),
    ...(maxPrice ? [{ key: "maxPrice", label: `Max ₹${maxPrice}`, value: maxPrice }] : []),
  ];

  return {
    q,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
    setParam,
    setPage,
    reset,
    buildUrl,
    activeFilters,
  };
}
