"use client";

import React from "react";
import { motion } from "framer-motion";

export default function BrandGallery() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col items-center text-center space-y-1">
        <span className="text-[9px] tracking-[0.25em] uppercase text-muted-foreground font-medium">Digital Lookbook inspiration</span>
        <h2 className="text-xl font-display tracking-widest uppercase">STUDIO INSPIRED INSPIRATION</h2>
        <div className="w-8 h-[1px] bg-primary" />
      </div>

      {/* 2-row premium abstract grid alignment mapping layout options */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.01 }}
            className="relative aspect-square bg-soft border border-border group overflow-hidden rounded-md"
          >
            <div className="absolute inset-0 bg-muted transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/30 flex items-center justify-center">
              <span className="text-white text-[10px] tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Shop Look
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}