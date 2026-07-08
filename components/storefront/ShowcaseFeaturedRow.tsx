"use client";

import React from "react";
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

interface ShowcaseFeaturedRowProps {
  products: Product[];
}

export default function ShowcaseFeaturedRow({ products }: ShowcaseFeaturedRowProps) {
  // Display up to 4 featured products in a grid
  const showcaseItems = products.slice(0, 4);

  if (showcaseItems.length === 0) return null;

  return (
    <section className="space-y-8">
      <div className="flex flex-col items-center text-center space-y-2">
        <span className="text-xs tracking-widest uppercase text-muted-foreground font-medium">
          Exquisite Highlights
        </span>
        <h2 className="text-2xl sm:text-3xl font-display font-normal tracking-tight text-foreground">
          Featured Spotlight
        </h2>
        <div className="w-12 h-[2px] bg-primary" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {showcaseItems.map((product) => (
          <LuxuryProductCard 
            key={product.id} 
            product={product} 
            badgeText="FEATURED" 
          />
        ))}
      </div>
    </section>
  );
}