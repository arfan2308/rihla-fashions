"use client";

import { useCallback } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useSearch } from "@/hooks/useSearch";
import SearchBar from "@/components/search/SearchBar";
import FilterSidebar from "@/components/search/FilterSidebar";
import ActiveFilters from "@/components/search/ActiveFilters";
import SortDropdown from "@/components/search/SortDropdown";
import ProductGrid from "@/components/storefront/ProductGrid";
import Pagination from "@/components/common/Pagination";
import LoadingSpinner from "@/components/common/LoadingSpinner";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SearchClientProps {
  categories: Category[];
}

export default function SearchClient({ categories }: SearchClientProps) {
  const { q, category, minPrice, maxPrice, sort, page, setParam, setPage, reset, activeFilters } =
    useFilters();

  const { results, total, totalPages, loading, error } = useSearch({
    q,
    category,
    minPrice,
    maxPrice,
    sort,
    page,
  });

  const handleRemoveFilter = useCallback(
    (key: string) => setParam(key, ""),
    [setParam]
  );

  const hasQuery = q || category || minPrice || maxPrice;

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <SearchBar
        value={q}
        onChange={(v) => setParam("q", v)}
        autoFocus
        className="max-w-2xl"
      />

      {/* Toolbar row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FilterSidebar
            categories={categories}
            values={{ category, minPrice, maxPrice }}
            onFilter={setParam}
            onReset={reset}
          />
          {total > 0 && (
            <span className="text-sm text-muted-foreground">
              {total} result{total !== 1 ? "s" : ""}
              {q && <> for &ldquo;<strong className="text-foreground">{q}</strong>&rdquo;</>}
            </span>
          )}
        </div>
        <SortDropdown value={sort} onChange={(v) => setParam("sort", v)} />
      </div>

      {/* Active filters */}
      <ActiveFilters
        filters={activeFilters}
        onRemove={handleRemoveFilter}
        onClearAll={reset}
      />

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      ) : !hasQuery && results.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <p className="text-muted-foreground text-sm">
            Start typing to search for products, or use the filters to browse by category and price.
          </p>
        </div>
      ) : (
        <>
          <ProductGrid products={results} columns={4} emptyMessage="No products match your search." />
          {totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              className="pt-4"
            />
          )}
        </>
      )}
    </div>
  );
}
