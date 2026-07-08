import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getAllCategories } from "@/services/category.service";
import { listProducts } from "@/services/product.service";
import { buildBreadcrumbList, buildCollectionPage } from "@/lib/structured-data";
import Container from "@/components/layout/Container";
import CategoryBreadcrumb from "@/components/categories/CategoryBreadcrumb";
import CategoryCard from "@/components/categories/CategoryCard";
import ProductGrid from "@/components/storefront/ProductGrid";
import { ShoppingBag } from "lucide-react"; 

export const revalidate = 3600;

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://rihlafashion.com";

export async function generateStaticParams() {
  const tree = await getAllCategories(false);
  const slugs: { slug: string }[] = [];
  function collect(cats: typeof tree) {
    for (const c of cats) {
      slugs.push({ slug: c.slug });
      if (c.children?.length) collect(c.children);
    }
  }
  collect(tree);
  return slugs;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};

  const title = category.seoTitle ?? `${category.name} | Rihla Fashion`;
  const description =
    category.metaDescription ??
    category.description ??
    `Shop ${category.name} at Rihla Fashion — premium ethnic wear.`;
  const canonical = category.canonicalUrl ?? `${BASE_URL}/category/${category.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: { "en-IN": canonical },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Rihla Fashion",
      images: category.image ? [{ url: category.image, alt: category.name }] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, { data: products }] = await Promise.all([
    getCategoryBySlug(slug),
    listProducts({ categorySlug: slug, limit: 48, sortBy: "newest" }),
  ]);
  if (!category || !category.isActive) notFound();

  const serializedProducts = products.map((p) => ({
    ...p,
    price: Number(p.price),
    salePrice: p.salePrice != null ? Number(p.salePrice) : null,
  }));

  const breadcrumbSegments = [];
  if (category.parent) {
    breadcrumbSegments.push({ name: category.parent.name, href: `/category/${category.parent.slug}` });
  }
  breadcrumbSegments.push({ name: category.name });

  const breadcrumbJsonLd = buildBreadcrumbList([
    { name: "Home", url: BASE_URL },
    ...breadcrumbSegments.map((s) => ({ name: s.name, url: s.href ? `${BASE_URL}${s.href}` : `${BASE_URL}/category/${slug}` })),
  ]);

  const collectionJsonLd = buildCollectionPage({
    name: category.seoTitle ?? category.name,
    description: category.metaDescription ?? category.description ?? undefined,
    url: `/category/${slug}`,
    image: category.image ?? undefined,
    breadcrumb: [
      { name: "Home", url: BASE_URL },
      ...breadcrumbSegments.map((s) => ({ name: s.name, url: s.href ? `${BASE_URL}${s.href}` : `${BASE_URL}/category/${slug}` })),
    ],
  });

  const totalProductsCount = category._count?.products ?? serializedProducts.length;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      {/* 1. Premium Hero Section with Ambient Aspect Scaling */}
      <div className="relative w-full overflow-hidden bg-soft border-b border-border/60 transition-all duration-500">
        {category.image ? (
          <div className="relative w-full flex flex-col md:grid md:grid-cols-12 bg-foreground items-stretch min-h-[460px] md:h-[60vh] max-h-[680px]">
            
            {/* Left Side: Editorial Typography Panel */}
            <div className="relative z-10 col-span-5 flex flex-col justify-between p-8 sm:p-12 lg:p-16 text-background bg-gradient-to-b md:bg-gradient-to-r from-foreground via-foreground/95 to-foreground/70 order-2 md:order-1">
              
              {/* Premium Luxury Breadcrumb Navigation Overlay */}
              <div className="mb-8 md:mb-0">
                <nav className="inline-flex items-center space-x-1 text-[10px] font-medium tracking-[0.25em] uppercase text-background/40">
                  <span className="hover:text-background transition-colors duration-300 cursor-pointer">Home</span>
                  <span className="text-background/30 font-light select-none text-[8px] px-1">/</span>
                  <CategoryBreadcrumb 
                    segments={breadcrumbSegments} 
                    className="flex items-center gap-1.5 [&_a]:text-background/40 [&_a]:transition-colors [&_a]:duration-300 hover:[&_a]:text-background [&_span]:text-background/30" 
                  />
                </nav>
              </div>

              {/* Title & Description Context */}
              <div className="space-y-4 my-auto pt-4 pb-8 md:py-0">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight font-display text-background leading-[1.15]">
                  {category.name}
                </h1>
                {category.description && (
                  <p className="max-w-md text-xs sm:text-sm text-background/60 font-light leading-relaxed tracking-wide opacity-90">
                    {category.description}
                  </p>
                )}
              </div>

              {/* Dynamic Piece Counter Meter */}
              <div className="text-[10px] font-medium tracking-[0.2em] uppercase text-background/40 border-t border-background/20 pt-4 flex items-center justify-between">
                <span>Collection Edit</span>
                <span className="text-background font-display italic tracking-normal lowercase text-sm">{totalProductsCount} items</span>
              </div>
            </div>

            {/* Right Side: Smart Aspect Contain Canvas (No Cropping) */}
            <div className="relative col-span-7 bg-foreground/90 overflow-hidden flex items-center justify-center order-1 md:order-2 h-[260px] sm:h-[340px] md:h-auto">
              {/* Blurs background wallpaper slightly to blend contrasting image bounds smoothly */}
              <div 
                className="absolute inset-0 bg-cover bg-center blur-xl opacity-20 scale-110"
                style={{ backgroundImage: `url(${category.image})` }}
              />
              <img
                src={category.image}
                alt={category.name}
                className="relative max-w-full max-h-full w-auto h-auto object-contain z-10 transition-transform duration-700 ease-out p-4 md:p-8"
              />
              <div className="absolute inset-0 bg-black/[0.03] pointer-events-none z-20" />
            </div>

          </div>
        ) : (
          /* Minimalist Luxury Text Header Fallback (No Media Asset provided) */
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center space-y-6">
            <nav className="inline-flex items-center justify-center space-x-1 text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground">
              <span className="hover:text-foreground transition-colors duration-300 cursor-pointer">Home</span>
              <span className="text-border font-light select-none text-[8px] px-1">/</span>
              <CategoryBreadcrumb 
                segments={breadcrumbSegments} 
                className="flex items-center gap-1.5 [&_a]:text-muted-foreground [&_a]:transition-colors [&_a]:duration-300 hover:[&_a]:text-foreground [&_span]:text-border"
              />
            </nav>
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl font-light tracking-tight text-foreground font-display">
                {category.name}
              </h1>
              {category.description && (
                <p className="max-w-xl mx-auto text-xs sm:text-sm text-muted-foreground font-light leading-relaxed tracking-wide">
                  {category.description}
                </p>
              )}
            </div>
            <div className="w-16 h-[1px] bg-border mx-auto pt-2" />
          </div>
        )}
      </div>

      <Container className="pb-24 pt-16 space-y-20 max-w-7xl mx-auto">
        {/* 2. Subcategories Component Container Presentation */}
        {category.children && category.children.length > 0 && (
          <section className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-[11px] font-medium tracking-[0.25em] uppercase text-foreground">
                Explore Sub-Collections
              </h2>
              <span className="text-xs text-muted-foreground font-light tracking-wider italic font-display">
                {category.children.length} dynamic categories
              </span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {category.children.map((child) => (
                <div 
                  key={child.id} 
                  className="group relative flex flex-col overflow-hidden rounded-sm transition-transform duration-500 hover:-translate-y-1"
                >
                  <CategoryCard
                    name={child.name}
                    slug={child.slug}
                    description={child.description}
                    image={child.image}
                    productCount={child._count?.products}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 3. Product Presentation Suite Panel */}
        <section className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-border pb-5 gap-4">
            <div className="space-y-1">
              <h2 className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground">
                The Master Catalogue
              </h2>
              <p className="text-lg font-medium tracking-wide text-foreground font-display">
                {category.image ? "All Curated Works" : `Discover ${category.name}`}
              </p>
            </div>
            <div className="text-[10px] font-medium tracking-[0.15em] text-muted-foreground uppercase bg-muted/60 px-4 py-2 border border-border/50 rounded-xs">
              {totalProductsCount} Available Adaptations
            </div>
          </div>

          {/* 4. Product Grid Core Presentation */}
          {serializedProducts.length > 0 ? (
            <div className="transition-opacity duration-300 ease-in-out">
              <ProductGrid
                title="" 
                products={serializedProducts}
                columns={4}
                emptyMessage="No products in this category yet."
              />
            </div>
          ) : (
            /* 5. Minimalist Luxury Empty State Block */
            <div className="flex flex-col items-center justify-center text-center py-24 px-4 bg-soft/50 rounded-sm border border-dashed border-border max-w-xl mx-auto space-y-4">
              <div className="p-4 bg-background rounded-full shadow-sm text-muted-foreground">
                <ShoppingBag className="w-5 h-5 stroke-[1.2]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-foreground tracking-wide">
                  Collection Refresh In Progress
                </h3>
                <p className="text-xs text-muted-foreground font-light max-w-xs leading-relaxed">
                  We are updating this segment with new design layouts shortly.
                </p>
              </div>
            </div>
          )}
        </section>
      </Container>
    </>
  );
}