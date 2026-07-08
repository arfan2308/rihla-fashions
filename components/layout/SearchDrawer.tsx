"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, ArrowRight } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import { useDebounce } from "@/hooks/useDebounce";
import type { SearchProduct } from "@/hooks/useSearch";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  imageAlt: string | null;
}

export default function SearchDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  const { categories, loading: categoriesLoading } = useCategories();

  const flatCategories: CategoryItem[] = categories.flatMap((c) => [
    { id: c.id, name: c.name, slug: c.slug, image: c.image, imageAlt: c.imageAlt },
    ...(c.children ?? []).map((ch) => ({
      id: ch.id,
      name: ch.name,
      slug: ch.slug,
      image: ch.image,
      imageAlt: ch.imageAlt,
    })),
  ]);

  const performSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults([]);
      setSearched(false);
      return;
    }
    setSearching(true);
    setSearched(false);
    try {
      const params = new URLSearchParams();
      params.set("q", trimmed);
      params.set("limit", "8");
      const res = await fetch(`/api/search?${params.toString()}`);
      const data = await res.json() as { success: boolean; data: SearchProduct[] };
      if (data.success) {
        setResults(data.data);
      }
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
      setSearched(true);
    }
  }, []);

  useEffect(() => {
    if (debouncedQuery) {
      performSearch(debouncedQuery);
    } else {
      setResults([]);
      setSearched(false);
    }
  }, [debouncedQuery, performSearch]);

  function submitSearch(query: string) {
    const q = query.trim();
    if (!q) return;
    onClose();
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function goToProduct(slug: string) {
    onClose();
    router.push(`/product/${slug}`);
  }

  function goToCategory(slug: string) {
    onClose();
    router.push(`/category/${slug}`);
  }

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      document.body.style.overflow = "hidden";
    } else {
      setQuery("");
      setResults([]);
      setSearched(false);
    }
    const handleKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const showCategories = !query.trim();
  const hasResults = results.length > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Panel */}
      <motion.div
        initial={{ y: "-100%" }}
        animate={{ y: 0 }}
        exit={{ y: "-100%" }}
        transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
        className="absolute top-0 inset-x-0 bg-background border-b border-border shadow-2xl z-10 max-h-[85vh] overflow-y-auto"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Search Input */}
          <div className="flex items-center border-b-2 border-border pb-3 focus-within:border-primary transition-colors">
            <Search className="h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH RIHLA FASHION..."
              className="w-full bg-transparent border-none text-base font-medium uppercase tracking-widest placeholder:text-muted-foreground/40 focus:outline-none"
              onKeyDown={(e) => e.key === "Enter" && submitSearch(e.currentTarget.value)}
            />
            <button onClick={onClose} aria-label="Close panel" className="flex-shrink-0 ml-2 p-1 hover:text-primary transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content Area */}
          <div className="mt-6">
            <AnimatePresence mode="wait">
              {/* ─── CATEGORIES (empty query) ─── */}
              {showCategories && (
                <motion.div
                  key="categories"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-4">
                    Popular Categories
                  </h3>

                  {categoriesLoading ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="space-y-2">
                          <div className="aspect-square bg-muted animate-pulse rounded-lg" />
                          <div className="h-3 w-2/3 bg-muted animate-pulse rounded mx-auto" />
                        </div>
                      ))}
                    </div>
                  ) : flatCategories.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No categories available.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {flatCategories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => goToCategory(cat.slug)}
                          className="group text-left space-y-2"
                        >
                          <div className="relative aspect-square overflow-hidden rounded-md bg-soft border border-border">
                            {cat.image ? (
                              <Image
                                src={cat.image}
                                alt={cat.imageAlt || cat.name}
                                fill
                                sizes="200px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                <span className="text-2xl font-display text-muted-foreground/30">
                                  {cat.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          <p className="text-xs font-medium uppercase tracking-wider text-center text-muted-foreground group-hover:text-primary transition-colors">
                            {cat.name}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ─── LOADING STATE ─── */}
              {!showCategories && searching && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <h3 className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground mb-4">
                    Searching...
                  </h3>
                  <div className="space-y-3">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 p-2">
                        <div className="h-16 w-16 bg-muted/50 animate-pulse rounded-md flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
                          <div className="h-2 w-1/3 bg-muted animate-pulse rounded" />
                          <div className="h-3 w-1/4 bg-muted animate-pulse rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ─── SEARCH RESULTS ─── */}
              {!showCategories && !searching && hasResults && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
                      {results.length} Result{results.length !== 1 ? "s" : ""}
                    </h3>
                    <button
                      onClick={() => submitSearch(query)}
                      className="text-[11px] font-medium uppercase tracking-wider text-primary hover:underline flex items-center gap-1"
                    >
                      View All <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {results.map((product) => {
                      const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
                      const hasSale = product.salePrice != null && product.salePrice < product.price;
                      return (
                        <button
                          key={product.id}
                          onClick={() => goToProduct(product.slug)}
                          className="flex items-center gap-4 w-full p-2 rounded-md hover:bg-soft transition-colors text-left group"
                        >
                          {/* Thumbnail */}
                          <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md bg-soft border border-border">
                            {primaryImage ? (
                              <Image
                                src={primaryImage.url}
                                alt={primaryImage.alt || product.name}
                                fill
                                sizes="64px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full">
                                <span className="text-lg font-display text-muted-foreground/30">
                                  {product.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                              {product.name}
                            </p>
                            {product.category?.name && (
                              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                                {product.category.name}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                              {hasSale ? (
                                <>
                                  <span className="text-sm font-semibold text-primary">
                                    ₹{product.salePrice!.toLocaleString("en-IN")}
                                  </span>
                                  <span className="text-xs text-muted-foreground line-through">
                                    ₹{product.price.toLocaleString("en-IN")}
                                  </span>
                                </>
                              ) : (
                                <span className="text-sm font-semibold text-foreground">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </span>
                              )}
                            </div>
                          </div>

                          <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors flex-shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* ─── EMPTY RESULTS ─── */}
              {!showCategories && !searching && searched && !hasResults && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="py-16 text-center space-y-3"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-soft border border-border">
                    <Search className="h-5 w-5 text-muted-foreground/40" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">No products found.</p>
                    <p className="text-xs text-muted-foreground">
                      Try searching with another keyword.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}