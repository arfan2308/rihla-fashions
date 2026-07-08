"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

const reviews = [
  { name: "Ananya R.", rating: 5, body: "The absolute weight of the handloom sari is magnificent. Truly mimics direct couture house sourcing." },
  { name: "Priya M.", rating: 5, body: "Flawless shipping updates to Mumbai. The gold borders display authentic artisan work." },
  { name: "Meera K.", rating: 5, body: "Exceptional design curation. Finally a premium brand that prioritizes pure materials over synthetics." },
];

export default function TestimonialMarquee() {
  const [idx, setIdx] = useState(0);
  return (
    <section className="bg-soft py-12 px-6 border border-border rounded-md flex flex-col items-center text-center max-w-4xl mx-auto relative overflow-hidden">
      <div className="flex items-center gap-0.5 text-primary mb-4">
        {[...Array(5)].map((_, i) => <Star key={i} className="h-3 w-3 fill-current" />)}
      </div>

      <div className="h-24 sm:h-16 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm font-display italic text-foreground tracking-wide max-w-2xl leading-relaxed"
          >
            &ldquo;{reviews[idx].body}&rdquo;
          </motion.p>
        </AnimatePresence>
      </div>

      <span className="text-[10px] uppercase tracking-widest text-muted-foreground block font-medium mt-4">
        — {reviews[idx].name}
      </span>

      <div className="flex items-center gap-2 mt-6">
        <button 
          onClick={() => setIdx(prev => (prev - 1 + reviews.length) % reviews.length)} 
          className="p-1.5 rounded-full border border-border hover:bg-foreground hover:text-background transition-colors duration-300"
        >
          <ChevronLeft className="h-3 w-3" />
        </button>
        <button 
          onClick={() => setIdx(prev => (prev + 1) % reviews.length)} 
          className="p-1.5 rounded-full border border-border hover:bg-foreground hover:text-background transition-colors duration-300"
        >
          <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </section>
  );
}