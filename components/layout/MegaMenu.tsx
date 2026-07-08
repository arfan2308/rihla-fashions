"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface MegaMenuChild {
  label: string;
  href: string;
}

interface MegaMenuProps {
  category: string;
  subcategories?: MegaMenuChild[];
}

export default function MegaMenu({ category: _category, subcategories = [] }: MegaMenuProps) {
  const menuData = {
    featured: ["New Arrivals", "Best Sellers", "E-Gift Cards", "The Silk Route Collection"],
    trending: ["Linen Essentials", "Indigo Dyes", "Pastel Wedding Suites", "Monochrome Sets"]
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="absolute top-full left-0 w-[80vw] max-w-[900px] bg-background border border-border shadow-xl p-8 grid grid-cols-4 gap-8 z-50 rounded-md"
    >
      <div>
        <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">Featured</h4>
        <ul className="space-y-2.5">
          {menuData.featured.map((item) => (
            <li key={item}><Link href="#" className="text-sm text-foreground hover:text-primary transition-colors duration-200">{item}</Link></li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">Shop Categories</h4>
        <ul className="space-y-2.5">
          {subcategories.map((item) => (
            <li key={item.href}><Link href={item.href} className="text-sm text-foreground hover:text-primary transition-colors duration-200">{item.label}</Link></li>
          ))}
          {subcategories.length === 0 && (
            <li><Link href="/search" className="text-sm text-foreground hover:text-primary transition-colors duration-200">Browse All</Link></li>
          )}
        </ul>
      </div>

      <div>
        <h4 className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground mb-4">Trending</h4>
        <ul className="space-y-2.5">
          {menuData.trending.map((item) => (
            <li key={item}><Link href={`/search?q=${encodeURIComponent(item)}`} className="text-sm text-foreground hover:text-primary transition-colors duration-200">{item}</Link></li>
          ))}
        </ul>
      </div>

      <div className="relative group overflow-hidden rounded-md bg-soft aspect-[4/5] flex items-end p-4">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
        <div className="absolute inset-0 w-full h-full bg-muted group-hover:scale-105 transition-transform duration-500 flex items-center justify-center text-xs text-muted-foreground uppercase tracking-widest">
          Summer Lookbook
        </div>
        <div className="relative z-20 text-white">
          <p className="text-[10px] font-medium uppercase tracking-widest mb-1 text-background/60">New Collection</p>
          <h3 className="font-display text-lg leading-tight mb-2">Modern Handlooms</h3>
          <Link href="#" className="text-xs font-medium underline underline-offset-4">Shop Now</Link>
        </div>
      </div>
    </motion.div>
  );
}