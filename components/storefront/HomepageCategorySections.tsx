"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import LuxuryProductCard from "./LuxuryProductCard";

// ── Types (match service PublicHomepageSection) ───────────────────────────────

interface SectionProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  image: string | null;
  imageAlt: string | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  displayOrder: number;
}

interface SectionCategoryBlock {
  itemId: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  displayOrder: number;
  products: SectionProduct[];
}

export interface PublicHomepageSection {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
  categories: SectionCategoryBlock[];
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function HomepageCategorySections({
  sections,
}: {
  sections: PublicHomepageSection[];
}) {
  if (!sections.length) return null;

  return (
    <div className="space-y-24">
      {sections.map((section) => (
        <div key={section.id} className="space-y-12">
          {/* Section heading */}
          <div className="flex flex-col items-center text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-display font-normal tracking-tight text-foreground">
              {section.title}
            </h2>
            <div className="w-12 h-[2px] bg-primary" />
          </div>

          {/* Category blocks */}
          {section.categories.map((block) => (
            <section key={block.itemId} className="space-y-6">
              {/* Category heading + View All */}
              <div className="flex items-center justify-between border-b border-border pb-4">
                <h3 className="text-lg font-display font-normal tracking-tight text-foreground">
                  {block.categoryName}
                </h3>
                <Link
                  href={`/category/${block.categorySlug}`}
                  className="group inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors duration-200"
                >
                  View All
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              {/* Product grid — horizontal scroll on mobile, 4-col on desktop */}
              <div className="flex overflow-x-auto pb-4 md:pb-0 scrollbar-hide snap-x snap-mandatory gap-4 md:grid md:grid-cols-4 md:gap-6">
                {block.products.map((product, idx) => (
                  <ProductCardWrapper key={product.id} product={product} idx={idx} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── ProductCardWrapper ────────────────────────────────────────────────────────

function ProductCardWrapper({ product, idx }: { product: SectionProduct; idx: number }) {
  // Transform SectionProduct to match LuxuryProductCard's Product interface
  const luxuryProduct = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    salePrice: product.salePrice,
    images: product.image
      ? [{ url: product.image, alt: product.imageAlt, isPrimary: true }]
      : [],
  };

  // Determine badge text
  let badgeText: string | undefined;
  if (product.isNewArrival) badgeText = "NEW";
  else if (product.isBestSeller) badgeText = "BEST SELLER";
  else if (product.isFeatured) badgeText = "FEATURED";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.05, duration: 0.5 }}
      className="min-w-[75vw] sm:min-w-[45vw] md:min-w-0 snap-start snap-always shrink-0 md:shrink"
    >
      <LuxuryProductCard product={luxuryProduct} badgeText={badgeText} />
    </motion.div>
  );
}
