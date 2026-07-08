"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  imageAlt?: string | null;
  _count?: { products: number } | null;
}

export default function PremiumCategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col items-center text-center space-y-1">
        <h2 className="text-2xl font-display tracking-widest uppercase">Shop By Category</h2>
        <div className="w-8 h-[1px] bg-primary" />
      </div>

      {/* Horizontal Scroller for mobile devices, Grid for wide viewports */}
      <div className="flex overflow-x-auto pb-4 md:pb-0 scrollbar-none snap-x md:grid md:grid-cols-4 gap-4 lg:gap-6">
        {categories.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.04, duration: 0.6 }}
            className="min-w-[240px] sm:min-w-[280px] md:min-w-0 snap-start group relative bg-soft overflow-hidden border border-border rounded-md"
          >
            <Link href={`/category/${cat.slug}`} className="block relative aspect-[3/4] overflow-hidden">
              <Image
                src={cat.image || "/placeholder-category.svg"}
                alt={cat.imageAlt || cat.name}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80 transition-opacity group-hover:opacity-90" />
              
              {/* Gold Outline Overlay effect on active interaction */}
              <div className="absolute inset-3 border border-white/0 transition-all duration-500 group-hover:border-primary/40 pointer-events-none" />

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="text-sm font-display uppercase tracking-widest font-normal">{cat.name}</h3>
                {cat._count && (
                  <p className="text-[10px] tracking-widest uppercase text-background/60 font-light mt-0.5">
                    {cat._count.products} Creations
                  </p>
                )}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}