import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { getFlatCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import AdminCategoryTable from "@/components/categories/AdminCategoryTable";
import { Plus, Layers3 } from "lucide-react";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdminOrRedirect();
  const categories = await getFlatCategories(true);

  return (
    <Container className="py-10 space-y-8 max-w-[1600px] mx-auto text-foreground">
      {/* Premium Luxury Administrative Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 pb-6 border-b border-border/40">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium uppercase tracking-widest text-primary bg-primary/10 px-2.5 py-1 rounded-full flex items-center gap-1">
              <Layers3 className="h-3 w-3" /> Store Architecture
            </span>
          </div>
          <h1 className="text-3xl font-display font-normal tracking-tight text-foreground sm:text-4xl">
            Categories
          </h1>
          <p className="text-sm text-muted-foreground font-medium max-w-2xl">
            Organize collections, nesting limits, and taxonomies for optimal storefront discoverability.
          </p>
        </div>

        {/* Global System Action Component */}
        <div className="shrink-0">
          <Button 
            asChild
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs tracking-wide uppercase px-4 py-2.5 h-10 rounded-xl shadow-sm hover:shadow active:scale-95 transition-all duration-200 flex items-center gap-2"
          >
            <Link href="/admin/categories/new">
              <Plus className="h-4 w-4 stroke-[2.5]" />
              New Category
            </Link>
          </Button>
        </div>
      </div>

      {/* Structured Category Interface Layer */}
      <div className="bg-background border border-border/60 rounded-xl shadow-sm overflow-hidden p-1 sm:p-2 backdrop-blur-sm animate-in fade-in-50 duration-300">
        <AdminCategoryTable categories={categories} />
      </div>
    </Container>
  );
}