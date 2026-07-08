import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/common/EmptyState";
import { Package, ArrowRight } from "lucide-react";

interface ProductGridProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  images: { url: string; alt?: string | null; isPrimary?: boolean }[];
  category?: { name: string } | null;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
}

interface ProductGridProps {
  products: ProductGridProduct[];
  title?: string;
  viewAllHref?: string;
  emptyMessage?: string;
  columns?: 2 | 3 | 4;
}

export default function ProductGrid({
  products,
  title,
  viewAllHref,
  emptyMessage = "No products found.",
  columns = 4,
}: ProductGridProps) {
  const gridClass = {
    2: "grid-cols-2",
    3: "grid-cols-2 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  }[columns];

  return (
    <section className="space-y-6">
      {(title || viewAllHref) && (
        <div className="flex items-center justify-between border-b border-border pb-4">
          {title && (
            <h2 className="text-2xl font-display font-normal tracking-tight text-foreground">
              {title}
            </h2>
          )}
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors duration-200"
            >
              View All
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          )}
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState icon={Package} title="No products" description={emptyMessage} />
      ) : (
        <div className={`grid ${gridClass} gap-4 sm:gap-6`}>
          {products.map((p) => {
            const primary = p.images.find((i) => i.isPrimary) ?? p.images[0];
            return (
              <ProductCard
                key={p.id}
                id={p.id}
                name={p.name}
                slug={p.slug}
                price={p.price}
                salePrice={p.salePrice}
                image={primary?.url}
                imageAlt={primary?.alt ?? p.name}
                category={p.category?.name}
                isFeatured={p.isFeatured}
                isNewArrival={p.isNewArrival}
                isBestSeller={p.isBestSeller}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
