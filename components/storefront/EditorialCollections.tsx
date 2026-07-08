"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const collections = [
  { title: "Wedding Heritage", tag: "Grand Silhouette", href: "/search?collection=wedding", color: "bg-foreground" },
  { title: "Festive Radiance", tag: "Artisanal Drapes", href: "/search?collection=festive", color: "bg-foreground/90" },
  { title: "Everyday Elegance", tag: "Minimal Comfort", href: "/search?collection=everyday", color: "bg-foreground/80" },
];

export default function EditorialCollections() {
  return (
    <section className="space-y-8">
      <div className="flex flex-col items-center text-center space-y-1">
        <span className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground font-medium">Curated Assortments</span>
        <h2 className="text-2xl font-display tracking-widest uppercase">THE LOOKBOOKS</h2>
        <div className="w-8 h-[1px] bg-primary" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {collections.map((col, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1, duration: 0.6 }}
            className="relative aspect-[4/5] bg-soft overflow-hidden border border-border group"
          >
            {/* Structural Graphic Backdrop Layer */}
            <div className={`absolute inset-0 mix-blend-overlay opacity-20 transition-transform duration-700 group-hover:scale-105 ${col.color}`} />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            
            <div className="absolute inset-4 border border-white/0 transition-all duration-500 group-hover:border-white/10" />

            <div className="absolute bottom-6 left-6 right-6 flex flex-col items-start text-white space-y-1">
              <span className="text-[9px] uppercase tracking-widest font-sans text-background/60 font-medium">{col.tag}</span>
              <h3 className="text-lg font-display tracking-wide uppercase font-normal">{col.title}</h3>
              <Link 
                href={col.href} 
                className="pt-2 text-[10px] uppercase font-medium tracking-widest text-primary inline-block hover:text-background transition-colors duration-300"
              >
                Discover Collection &rarr;
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}