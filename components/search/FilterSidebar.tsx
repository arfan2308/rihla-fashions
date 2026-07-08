"use client";

import { useState } from "react";
import { X, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface FilterValues {
  category: string;
  minPrice: string;
  maxPrice: string;
}

interface FilterSidebarProps {
  categories: Category[];
  values: FilterValues;
  onFilter: (key: string, value: string) => void;
  onReset: () => void;
}

function FilterContent({
  categories,
  values,
  onFilter,
  onReset,
}: FilterSidebarProps) {
  const [localMin, setLocalMin] = useState(values.minPrice);
  const [localMax, setLocalMax] = useState(values.maxPrice);

  function applyPrice() {
    onFilter("minPrice", localMin);
    onFilter("maxPrice", localMax);
  }

  return (
    <div className="space-y-6">
      {/* Category */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Category</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => onFilter("category", "")}
              className={cn(
                "w-full text-left rounded-md px-2.5 py-1.5 text-sm transition-colors",
                !values.category
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              All Categories
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onFilter("category", c.slug)}
                className={cn(
                  "w-full text-left rounded-md px-2.5 py-1.5 text-sm transition-colors",
                  values.category === c.slug
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Price Range (₹)</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            className="w-0 flex-1 h-9 rounded-md border border-border bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <span className="text-muted-foreground text-sm">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            className="w-0 flex-1 h-9 rounded-md border border-border bg-background px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button size="sm" variant="outline" className="w-full" onClick={applyPrice}>
          Apply
        </Button>
      </div>

      {/* Reset */}
      <Button size="sm" variant="ghost" className="w-full text-muted-foreground" onClick={onReset}>
        Reset All Filters
      </Button>
    </div>
  );
}

export default function FilterSidebar(props: FilterSidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden">
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setDrawerOpen(true)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {(props.values.category || props.values.minPrice || props.values.maxPrice) && (
            <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground font-medium">
              {[props.values.category, props.values.minPrice, props.values.maxPrice].filter(Boolean).length}
            </span>
          )}
        </Button>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-52 shrink-0">
        <FilterContent {...props} />
      </aside>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden
        />
      )}

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-72 bg-background border-r border-border flex flex-col transition-transform duration-200 ease-in-out lg:hidden",
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center justify-between px-4 border-b border-border shrink-0">
          <span className="text-sm font-semibold">Filters</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close filters"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <FilterContent {...props} />
        </div>
      </div>
    </>
  );
}
