"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const ANNOUNCEMENTS = [
  "Free Premium Shipping on Orders Above ₹999",
  "Easy 14-day Returns & Exchanges",
  "Crafted with 100% Organic Handloom Fabrics",
];

export default function HeaderTopBar() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "36px", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="w-full bg-foreground text-background px-4 flex items-center relative overflow-hidden"
      >
        <div className="mx-auto text-center w-full max-w-7xl flex items-center justify-center h-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentIndex}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -15, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="text-[11px] font-medium tracking-[0.15em] uppercase"
            >
              {ANNOUNCEMENTS[currentIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="absolute right-4 p-1 hover:text-background/60 transition-colors"
          aria-label="Dismiss Announcements"
        >
          <X className="h-3 w-3 stroke-[2]" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}