import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import SearchClient from "./_components/SearchClient";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { Search } from "lucide-react"; // UI-only enrichment

export const metadata: Metadata = {
  title: "Search — Rihla Fashion",
  description: "Search and filter products on Rihla Fashion.",
  robots: { index: false, follow: false },
};

export default async function SearchPage() {
  const tree = await getAllCategories(true);

  const categories = tree.flatMap((c) => [
    { id: c.id, name: c.name, slug: c.slug },
    ...(c.children ?? []).map((ch) => ({ id: ch.id, name: ch.name, slug: ch.slug })),
  ]);

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10">
      
      {/* 1. Premium Editorial Search Hero */}
      <div className="relative w-full overflow-hidden bg-gradient-to-b from-soft/80 via-soft/30 to-background border-b border-border">
        {/* Subtle geometric luxury grid vector layer for texture */}
        <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center space-y-4 relative z-10">
          <div className="inline-flex items-center justify-center p-2.5 bg-background border border-border/60 rounded-full shadow-xs mb-2 animate-fade-in text-muted-foreground">
            <Search className="w-4 h-4 stroke-[1.2]" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-foreground font-display">
              Search Products
            </h1>
            <p className="max-w-md mx-auto text-xs sm:text-sm text-muted-foreground font-light leading-relaxed tracking-wide">
              Discover premium ethnic wear and architectural silhouettes curated for every occasion.
            </p>
          </div>
          
          <div className="w-12 h-[1px] bg-border mx-auto pt-1" />
        </div>
      </div>

      {/* 2. Main Search Component Workspace */}
      <Container className="pb-28 pt-8 max-w-7xl mx-auto">
        <div className="transition-all duration-500 ease-in-out">
          <Suspense
            fallback={
              /* 3. Premium High-End Skeleton Loading Canvas State */
              <div className="w-full py-24 flex flex-col items-center justify-center space-y-4">
                <div className="relative flex items-center justify-center w-12 h-12">
                  {/* Subtle luxurious double pulse concentric ring visual effect */}
                  <div className="absolute inset-0 border border-border rounded-full animate-ping opacity-20" />
                  <LoadingSpinner size="lg" />
                </div>
                <p className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground animate-pulse">
                  Assembling Curation...
                </p>
              </div>
            }
          >
            {/* Wrapper layout layer ensuring SearchClient controls filter grids cleanly */}
            <div className="[&_.search-input-wrapper]:shadow-xs [&_.search-input-wrapper]:border-border [&_input]:placeholder-muted-foreground/50 [&_input]:font-light [&_button]:transition-all [&_button]:duration-300">
              <SearchClient categories={categories} />
            </div>
          </Suspense>
        </div>
      </Container>
    </div>
  );
}