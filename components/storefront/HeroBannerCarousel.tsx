"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";

interface AdminBanner {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  badge?: string | null;
  ctaText?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
}

interface HeroCarouselProps {
  banners: AdminBanner[];
  autoPlayInterval?: number; // Defaults to 6000ms
}

// Subtle editorial stagger for optional HTML overlays
const textualRevealVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.3 } },
};

export default function HeroCarousel({ banners, autoPlayInterval = 6000 }: HeroCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  
  const total = banners.length;
  const touchStartX = useRef<number | null>(null);

  // Memoized direction handlers
  const handleNext = useCallback(() => {
    setDirection("next");
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setDirection("prev");
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Autoplay clock loop configuration
  useEffect(() => {
    if (total <= 1 || isHovered) return;
    const systemTimer = setInterval(handleNext, autoPlayInterval);
    return () => clearInterval(systemTimer);
  }, [total, handleNext, autoPlayInterval, isHovered]);

  // Keyboard navigation architecture
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  // Touch Swipe Engine for premium mobile control responsiveness
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const currentX = e.touches[0].clientX;
    const configurationDiff = touchStartX.current - currentX;

    if (Math.abs(configurationDiff) > 60) { // Threshold requirements met
      if (configurationDiff > 0) handleNext();
      else handlePrev();
      touchStartX.current = null;
    }
  };

  const activeBanner = useMemo(() => banners[current], [banners, current]);

  if (!total) {
    return (
      <div className="w-full h-[75vh] lg:h-[85vh] min-h-[500px] bg-foreground flex items-center justify-center text-muted-foreground font-light tracking-widest text-xs uppercase">
        No Active Promotional Content Deployed
      </div>
    );
  }

  return (
    <section
      className="relative w-full h-[60vh] md:h-[75vh] lg:h-[85vh] xl:h-[90vh] overflow-hidden bg-foreground select-none group/carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      aria-label="Promotional Showcase Lookbook"
    >
      {/* 1. CINEMATIC BACKGROUND ASSET CONTAINER */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(8px)" }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            className="relative w-full h-full"
          >
            {/* Ken Burns Scale Animators via Hardware Accelerated Layers */}
            <motion.div
              initial={{ scale: direction === "next" ? 1.01 : 1.04 }}
              animate={{ scale: direction === "next" ? 1.05 : 1.01 }}
              transition={{ duration: autoPlayInterval / 1000 + 1, ease: "linear" }}
              className="relative w-full h-full"
            >
              {/* Desktop Render Target Configuration */}
              <div className="hidden md:block relative w-full h-full">
                <Image
                  src={activeBanner.imageUrl}
                  alt={activeBanner.title || `Rihla Fashion Banner Asset ${activeBanner.id}`}
                  fill
                  priority
                  loading="eager"
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>

              {/* Mobile Portrait Render Target Optimization */}
              <div className="block md:hidden relative w-full h-full">
                <Image
                  src={activeBanner.mobileImageUrl || activeBanner.imageUrl}
                  alt={activeBanner.title || `Rihla Fashion Mobile Banner Asset ${activeBanner.id}`}
                  fill
                  priority
                  loading="eager"
                  sizes="100vw"
                  className="object-cover object-center"
                />
              </div>
            </motion.div>

            {/* Master Click Catchment Layer mapping directly to admin links */}
            {activeBanner.linkUrl && (
              <Link
                href={activeBanner.linkUrl}
                className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                aria-label={activeBanner.title || "Explore featured collection"}
              />
            )}

            {/* Premium Linear Contrast Preservation Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15 z-20 pointer-events-none mix-blend-multiply" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 2. MINIMAL OVERLAY MANAGER (Renders only if marketing inputs metadata) */}
      <div className="absolute inset-x-0 bottom-6 md:bottom-12 z-30 pointer-events-none px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
        <AnimatePresence mode="wait">
          {(activeBanner.badge || activeBanner.title) ? (
            <motion.div
              key={`metadata-${current}`}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                visible: { transition: { staggerChildren: 0.08 } }
              }}
              className="max-w-xl text-left bg-black/10 backdrop-blur-md border border-white/10 p-4 sm:p-6 rounded-md pointer-events-auto"
            >
              {activeBanner.badge && (
                <motion.span
                  variants={textualRevealVariants}
                  className="text-[10px] tracking-[0.3em] font-medium text-primary uppercase block mb-1.5"
                >
                  {activeBanner.badge}
                </motion.span>
              )}
              {activeBanner.title && (
                <motion.h2
                  variants={textualRevealVariants}
                  className="text-xl sm:text-3xl font-display text-white tracking-wide leading-tight mb-2"
                >
                  {activeBanner.title}
                </motion.h2>
              )}
              {activeBanner.subtitle && (
                <motion.p
                  variants={textualRevealVariants}
                  className="text-sm text-white/80 mb-4 leading-relaxed"
                >
                  {activeBanner.subtitle}
                </motion.p>
              )}
              {activeBanner.linkUrl && (
                <motion.div variants={textualRevealVariants}>
                  <Link
                    href={activeBanner.linkUrl}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-white hover:text-primary transition-colors duration-300 group/link"
                  >
                    <span>{activeBanner.ctaText || "Shop Collection"}</span>
                    <ArrowUpRight className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </Link>
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* Explicit empty element placeholder enforces layout structural sync */
            <div className="hidden md:block" />
          )}
        </AnimatePresence>

        {/* 3. TIMELINE TIMING RUNWAY COMPONENT INDICATOR (Bottom Right Frame Aligned) */}
        <div className="flex flex-col items-start md:items-end gap-4 ml-auto md:ml-0 pointer-events-auto">
          <div className="flex items-center gap-2" role="progressbar" aria-valuenow={current + 1} aria-valuemin={1} aria-valuemax={total}>
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setDirection(index > current ? "next" : "prev");
                  setCurrent(index);
                }}
                className="group relative py-3 focus:outline-none"
                aria-label={`Shift viewer frame positioning directly to option ${index + 1}`}
              >
                {/* Horizontal Bar Construction */}
                <div className="h-[2px] w-8 sm:w-12 bg-white/20 transition-all group-hover:bg-white/40 overflow-hidden relative rounded-full">
                  {index === current && (
                    <motion.div
                      key={`${index}-${isHovered ? "paused" : "active"}`}
                      initial={{ left: "-100%" }}
                      animate={{ left: "0%" }}
                      transition={{
                        duration: isHovered ? 0 : autoPlayInterval / 1000,
                        ease: "linear",
                      }}
                      className="absolute top-0 bottom-0 left-0 w-full bg-primary"
                    />
                  )}
                  {index < current && <div className="absolute inset-0 bg-white/60" />}
                </div>
              </button>
            ))}
          </div>

          {/* 4. LUXURY GLASS NAVIGATION ARROW CONTROLS */}
          {total > 1 && (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={handlePrev}
                className="h-10 w-10 rounded-full border border-white/10 bg-black/10 backdrop-blur-md text-white flex items-center justify-center transition-all duration-300 hover:bg-background hover:text-foreground hover:border-background focus-visible:ring-2 focus-visible:ring-white outline-none shadow-xl"
                aria-label="Previous Frame View"
              >
                <ChevronLeft className="h-4 w-4 stroke-[1.5]" />
              </button>
              <button
                onClick={handleNext}
                className="h-10 w-10 rounded-full border border-white/10 bg-black/10 backdrop-blur-md text-white flex items-center justify-center transition-all duration-300 hover:bg-background hover:text-foreground hover:border-background focus-visible:ring-2 focus-visible:ring-white outline-none shadow-xl"
                aria-label="Next Frame View"
              >
                <ChevronRight className="h-4 w-4 stroke-[1.5]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}