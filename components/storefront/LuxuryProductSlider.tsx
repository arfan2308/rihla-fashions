"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LuxuryProductCard from "./LuxuryProductCard";

interface ProductImage {
  url: string;
  alt?: string | null;
  isPrimary?: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  images: ProductImage[];
  price: number;
  salePrice: number | null;
}

interface LuxuryProductSliderProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref: string;
  badgeText?: string;
}

export default function LuxuryProductSlider({
  title,
  subtitle,
  products,
  viewAllHref,
  badgeText,
}: LuxuryProductSliderProps) {
  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-display font-normal tracking-tight text-foreground">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground font-light">
              {subtitle}
            </p>
          )}
        </div>
        <Link
          href={viewAllHref}
          className="group inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors duration-200 shrink-0"
        >
          View All Collection
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Product Slider */}
      <div className="flex overflow-x-auto pb-4 lg:pb-0 scrollbar-hide snap-x snap-mandatory lg:grid lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="min-w-[75vw] sm:min-w-[45vw] md:min-w-[32vw] lg:min-w-0 snap-start snap-always"
          >
            <LuxuryProductCard product={product} badgeText={badgeText} />
          </div>
        ))}
      </div>
    </section>
  );
}