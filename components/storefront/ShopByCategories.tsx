"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export interface ShopCategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  imageAlt: string | null;
}

export default function ShopByCategories({
  categories,
}: {
  categories: ShopCategoryItem[];
}) {
  if (!categories.length) return null;

  return (
    <section className="space-y-8">
      {/* Section heading */}
      <div className="flex flex-col items-center text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-display font-normal tracking-tight text-foreground">
          Shop by Categories
        </h2>
        <div className="w-12 h-[2px] bg-primary" />
      </div>

      {/* Compact category grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
        {categories.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(idx * 0.04, 0.4), duration: 0.45 }}
          >
            <Link
              href={`/category/${cat.slug}`}
              className="group block space-y-2.5"
            >
              {/* Image */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-soft border border-border">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.imageAlt || cat.name}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full bg-gradient-to-b from-soft to-muted">
                        <span className="text-3xl font-display text-muted-foreground/30">
                          {cat.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
              </div>

              {/* Name */}
              <p className="text-xs sm:text-[13px] font-medium uppercase tracking-wider text-center text-muted-foreground group-hover:text-primary transition-colors duration-300">
                {cat.name}
              </p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
