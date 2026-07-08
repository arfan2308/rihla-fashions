import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts, listProducts } from "@/services/product.service";
import { buildProductSchema, buildBreadcrumbList } from "@/lib/structured-data";
import Container from "@/components/layout/Container";
import CategoryBreadcrumb from "@/components/categories/CategoryBreadcrumb";
import ProductGallery from "@/components/products/ProductGallery";
import PriceDisplay from "@/components/products/PriceDisplay";
import StockIndicator from "@/components/products/StockIndicator";
import ProductDetailTabs from "@/components/products/ProductDetailTabs";
import RelatedProducts from "@/components/products/RelatedProducts";
import VariantClientWrapper from "./_components/VariantClientWrapper";

export const revalidate = 600;

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://rihlafashion.com";

export async function generateStaticParams() {
  const { data } = await listProducts({ limit: 200 });
  return data.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  function toNum(v: { toNumber: () => number } | number | null | undefined) {
    if (v == null) return null;
    return typeof v === "number" ? v : v.toNumber();
  }

  const primaryImg = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const price = toNum(product.price) ?? 0;
  const salePrice = toNum(product.salePrice);

  const title = product.seoTitle ?? `${product.name} | Buy ${product.category.name} Online | Rihla Fashion`;
  const description = product.metaDescription ?? product.description ?? `Buy ${product.name} at Rihla Fashion`;
  const canonical = product.canonicalUrl ?? `${BASE_URL}/product/${slug}`;

  const ogImage = primaryImg?.url ?? undefined;

  return {
    title, description,
    alternates: { canonical, languages: { "en-IN": canonical } },
    openGraph: {
      title, description, url: canonical, siteName: "Rihla Fashion", type: "website",
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: product.name }] : [],
    },
    twitter: { card: "summary_large_image", title, description, images: ogImage ? [ogImage] : [] },
    robots: { index: true, follow: true },
    other: { "price:amount": String(salePrice ?? price), "price:currency": "INR" },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, related] = await Promise.all([
    getProductBySlug(slug),
    getRelatedProducts(slug, 6),
  ]);
  if (!product) notFound();

  function toNum(v: { toNumber: () => number } | number | null | undefined): number {
    if (v == null) return 0;
    return typeof v === "number" ? v : v.toNumber();
  }

  const price = toNum(product.price);
  const salePrice = product.salePrice ? toNum(product.salePrice) : null;
  const primaryImg = product.images.find((i) => i.isPrimary) ?? product.images[0];
  const totalStock = product.variants.reduce((s, v) => s + v.stockQuantity - v.reservedQuantity, 0);
  const availability = totalStock > 0 ? "InStock" : "OutOfStock";

  const productJsonLd = buildProductSchema({
    name: product.name, description: product.description ?? undefined,
    url: `/product/${slug}`, image: primaryImg?.url,
    price, salePrice, availability,
    brand: "Rihla Fashion", category: product.category.name,
  });

  const breadcrumbJsonLd = buildBreadcrumbList([
    { name: "Home", url: BASE_URL },
    { name: product.category.name, url: `${BASE_URL}/category/${product.category.slug}` },
    { name: product.name, url: `${BASE_URL}/product/${slug}` },
  ]);

  const variants = product.variants.map((v) => ({
    ...v,
    attributes: v.attributes as Record<string, string>,
    price: v.price ? toNum(v.price) : null,
    salePrice: v.salePrice ? toNum(v.salePrice) : null,
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <div className="bg-background min-h-screen selection:bg-primary/10">
        
        {/* 1. Premium Minimal Luxury Breadcrumb Navigation Track */}
        <div className="bg-soft/50 border-b border-border">
          <Container className="py-3.5 max-w-7xl mx-auto">
            <nav className="inline-flex items-center space-x-1 text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
              <span className="hover:text-foreground transition-colors duration-300 cursor-pointer">Home</span>
              <span className="text-border font-light select-none text-[8px] px-1">/</span>
              <CategoryBreadcrumb 
                segments={[
                  { name: product.category.name, href: `/category/${product.category.slug}` },
                  { name: product.name },
                ]} 
                className="flex items-center gap-1.5 [&_a]:text-muted-foreground [&_a]:transition-colors [&_a]:duration-300 hover:[&_a]:text-foreground [&_span]:text-border truncate max-w-[240px] sm:max-w-none"
              />
            </nav>
          </Container>
        </div>

        {/* 2. Asymmetric Lookbook Workspace Section Grid Layout */}
        <Container className="pt-12 pb-24 max-w-7xl mx-auto space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-start">
            
            {/* Left Column Window Pane: Media/Gallery Block */}
            <div className="lg:col-span-7 xl:col-span-8 sticky top-6 transition-all duration-500 rounded-xs overflow-hidden">
              <div className="p-1 sm:p-2 bg-soft/40 rounded-xs border border-border/60 shadow-sm">
                <ProductGallery images={product.images} productName={product.name} />
              </div>
            </div>

            {/* Right Column Window Pane: Checkout Configurator Detail Panel */}
            <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6 space-y-8 lg:pt-2">
              
              {/* Product Heading Metadata Suite */}
              <div className="space-y-3 border-b border-border pb-6">
                <p className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground">
                  {product.category.name}
                </p>
                <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-foreground font-display leading-[1.2]">
                  {product.name}
                </h1>
                
                <div className="pt-3 flex items-baseline gap-4">
                  <PriceDisplay price={price} salePrice={salePrice} size="lg" />
                </div>
              </div>

              {/* 3. Product Variant Architecture Wrapper Module */}
              {variants.length > 0 && (
                <div className="bg-soft/40 border border-border p-5 rounded-xs space-y-4 shadow-xs">
                  <div className="text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground block mb-1">
                    Configure Dimensions
                  </div>
                  <VariantClientWrapper
                    variants={variants}
                    basePrice={price}
                    baseSalePrice={salePrice}
                    productId={product.id}
                    productName={product.name}
                    productSlug={product.slug}
                    imageUrl={primaryImg?.url ?? null}
                  />
                </div>
              )}

              {/* 4. Real-time Logistics Availability Module */}
              {variants.length === 0 && (
                <div className="p-4 bg-soft border border-border/60 rounded-xs flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-light tracking-wide">Logistics Matrix</span>
                  <StockIndicator stockQuantity={0} />
                </div>
              )}

              {/* Luxury Guarantee Micro-Copy Accent Points */}
              <div className="pt-2 grid grid-cols-2 gap-4 text-[10px] tracking-wide text-muted-foreground font-light uppercase border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-border" /> Insured Premium Logistics
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-border" /> Artisan Curation Authenticated
                </div>
              </div>
            </div>
          </div>

          {/* 5. Editorial Specification Information Drawer Pane */}
          <section className="border-t border-border pt-16">
            <div className="max-w-4xl mx-auto bg-soft/20 rounded-xs p-1 sm:p-4 border border-border/80">
              <ProductDetailTabs description={product.description} tags={product.tags} />
            </div>
          </section>

          {/* 6. Curated Related Works Horizontal Showcase Strip */}
          <section className="border-t border-border pt-16 space-y-8">
            <div className="space-y-1">
              <h2 className="text-[11px] font-medium tracking-[0.25em] uppercase text-muted-foreground">
                Complementary Curation
              </h2>
              <p className="text-xl font-medium tracking-wide text-foreground font-display">
                Complete The Look
              </p>
            </div>
            
            <div className="[&_.related-heading]:hidden transition-transform duration-500">
              <RelatedProducts products={related.map((r) => ({
                ...r,
                price: Number(r.price),
                salePrice: r.salePrice != null ? Number(r.salePrice) : null,
              }))} />
            </div>
          </section>
        </Container>
      </div>
    </>
  );
}