"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PromotionStrip() {
  return (
    <div className="relative w-full h-[350px] sm:h-[450px] bg-foreground flex items-center justify-center overflow-hidden">
      {/* Absolute Background Ambience Mock */}
      <div className="absolute inset-0 bg-[url('/assets/images/promo-bg.jpg')] bg-cover bg-center opacity-30 mix-blend-luminosity scale-105 transition-transform duration-1000 hover:scale-100" />

      <div className="relative z-10 text-center px-4 max-w-2xl mx-auto space-y-4">
        <span className="text-[10px] font-medium tracking-[0.3em] uppercase text-primary">Summer Campaign 2026</span>
        <h2 className="text-3xl sm:text-5xl font-display font-light text-background tracking-widest leading-tight">
          THE ART OF EXTRAORDINARY WEAVES
        </h2>
        <p className="text-background/60 text-xs font-light tracking-wide max-w-md mx-auto leading-relaxed">
          Unlock modern festive formulations built through centuries of heritage craftsmanship.
        </p>
        <div className="pt-4">
          <Link 
            href="/collection/summer-2026" 
            className="inline-flex items-center gap-2 border border-background px-6 py-3 text-[10px] font-medium text-background uppercase tracking-[0.2em] hover:bg-background hover:text-foreground transition-all duration-300 rounded-sm"
          >
            Explore Collection
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}