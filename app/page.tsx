import type { Metadata } from "next";
import { buildWebSite } from "@/lib/structured-data";
import { getFeaturedProducts, getNewArrivals, getBestSellers } from "@/services/product.service";
import { getPublicHomepageSections } from "@/services/homepage-sections.service";
import { getActiveBanners } from "@/services/banner.service";
import { getAllCategories } from "@/services/category.service";

import HeaderWrapper from "@/components/layout/HeaderWrapper";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import HeroCarousel from "@/components/storefront/HeroBannerCarousel";
import TrustBar from "@/components/storefront/TrustBar";
import HomepageCategorySections from "@/components/storefront/HomepageCategorySections";
import ShopByCategories from "@/components/storefront/ShopByCategories";
import LuxuryProductSlider from "@/components/storefront/LuxuryProductSlider";
import PromotionStrip from "@/components/storefront/PromotionStrip";
import ShowcaseFeaturedRow from "@/components/storefront/ShowcaseFeaturedRow";
import TestimonialMarquee from "@/components/storefront/TestimonialMarquee";
import EditorialNewsletter from "@/components/storefront/EditorialNewsletter";
import Container from "@/components/layout/Container";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Rihla Fashion — Premium Fashion Store",
  description: "Shop premium ethnic wear for women — sarees, kurtis, lehengas, and more. Free shipping on orders above ₹999.",
  alternates: { canonical: "/", languages: { "en-IN": "/" } },
  openGraph: { type: "website", url: "/" },
};

function serializeProducts<
  T extends {
    price: { toNumber?: () => number } | number;
    salePrice?: { toNumber?: () => number } | number | null;
    variants?: Array<Record<string, unknown>>;
  }
>(products: T[]): (Omit<T, "price" | "salePrice" | "variants"> & {
  price: number;
  salePrice: number | null;
  variants: Array<Record<string, unknown>>;
})[] {
  return products.map(({ price, salePrice, variants, ...rest }) => ({
    ...rest,
    price: typeof price === "number" ? price : (price as { toNumber: () => number }).toNumber(),
    salePrice:
      salePrice == null
        ? null
        : typeof salePrice === "number"
        ? salePrice
        : (salePrice as { toNumber: () => number }).toNumber(),
    variants: (variants ?? []).map((v) => ({
      ...v,
      price: typeof v.price === "number" ? v.price : Number(v.price),
      salePrice: v.salePrice == null ? null : typeof v.salePrice === "number" ? v.salePrice : Number(v.salePrice),
      stockQuantity: typeof v.stockQuantity === "number" ? v.stockQuantity : Number(v.stockQuantity),
      reservedQuantity: typeof v.reservedQuantity === "number" ? v.reservedQuantity : Number(v.reservedQuantity),
      lowStockThreshold: typeof v.lowStockThreshold === "number" ? v.lowStockThreshold : Number(v.lowStockThreshold),
    })),
  }));
}

export default async function HomePage() {
  const [heroBanners, featured, newArrivals, bestSellers, homepageSections, categoryTree] =
    await Promise.all([
      getActiveBanners("HERO"),
      getFeaturedProducts(8),
      getNewArrivals(8),
      getBestSellers(8),
      getPublicHomepageSections(),
      getAllCategories(false),
    ]);

  const allCategories = categoryTree.flatMap((c) => [
    { id: c.id, name: c.name, slug: c.slug, image: c.image, imageAlt: c.imageAlt },
    ...(c.children ?? []).map((ch) => ({
      id: ch.id,
      name: ch.name,
      slug: ch.slug,
      image: ch.image,
      imageAlt: ch.imageAlt,
    })),
  ]);

  const websiteJsonLd = buildWebSite();
  const serializedNew = serializeProducts(newArrivals);
  const serializedBest = serializeProducts(bestSellers);
  const serializedFeatured = serializeProducts(featured);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <HeaderWrapper />
      
      <main className="min-h-screen bg-background text-foreground overflow-x-hidden pb-16 sm:pb-0">
        {/* SECTION 1: HERO IMAGE-FIRST ENGINE */}
        <HeroCarousel banners={heroBanners} />

        {/* SECTION 2: LUXURY VALIDATION TRUST STRIP */}
        <TrustBar />

        <Container className="space-y-24 py-16">
          {/* SECTION 3: SHOP BY CATEGORIES */}
          {allCategories.length > 0 && (
            <ShopByCategories categories={allCategories} />
          )}

          {/* SECTION 4: DYNAMIC HOMEPAGE CATEGORY SECTIONS */}
          <HomepageCategorySections sections={homepageSections} />

          {/* SECTION 5: CURATED NEW ARRIVALS INTERACTIVE LAYOUT */}
          {serializedNew.length > 0 && (
            <LuxuryProductSlider 
              title="NEW ARRIVALS" 
              subtitle="Latest fashion curated for you" 
              products={serializedNew} 
              viewAllHref="/search?new=true"
            />
          )}
        </Container>

        {/* SECTION 5: MIDDLE HERO INTEGRITY CAMPAIGN PROMOTION */}
        <PromotionStrip />

        <Container className="space-y-24 py-24">
          {/* SECTION 6: HIGH CONVERSION BEST SELLERS WITH PERFORMANCE REVEAL */}
          {serializedBest.length > 0 && (
            <LuxuryProductSlider 
              title="BEST SELLERS" 
              subtitle="The seasons absolute favorites" 
              products={serializedBest} 
              viewAllHref="/search?bestseller=true"
              badgeText="BEST SELLER"
            />
          )}


          {/* SECTION 8: ASYMMETRIC HORIZONTAL FEATURED MATRIX */}
          {serializedFeatured.length > 0 && (
            <ShowcaseFeaturedRow products={serializedFeatured} />
          )}

          {/* SECTION 9: SOCIAL PROOF REVIEWS ROW */}
          <TestimonialMarquee />

          {/* SECTION 10: INSPIRED INSTAGRAM LUMINOSITY MATRIX */}
          {/* <BrandGallery /> */}
        </Container>

        {/* SECTION 11: CONVERSION OPTIMIZED NEWSLETTER SYSTEM */}
        <EditorialNewsletter />
      </main>

      <Footer />
      <MobileNav />
    </>
  );
}