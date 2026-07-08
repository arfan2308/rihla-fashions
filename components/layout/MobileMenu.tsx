"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface LinkType {
  label: string;
  href: string;
  hasMega?: boolean;
  children?: { label: string; href: string }[];
}

export default function MobileMenu({ isOpen: _isOpen, onClose, links }: { isOpen: boolean; onClose: () => void; links: LinkType[] }) {
  const [expandedLink, setExpandedLink] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: 0 }}
        exit={{ x: "-100%" }}
        transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
        className="absolute inset-y-0 left-0 w-full max-w-sm bg-background border-r border-border flex flex-col z-10 p-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-4 mb-6">
          <span className="font-display font-normal tracking-[0.2em] text-lg">Rihla Fashion</span>
          <button onClick={onClose} aria-label="Close system drawer"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-4">
          {links.map((link) => (
            <div key={link.href} className="border-b border-border/60 pb-2">
              <div className="flex items-center justify-between">
                <Link href={link.href} className="text-sm font-medium uppercase tracking-widest block py-1" onClick={onClose}>
                  {link.label}
                </Link>
                {link.hasMega && (
                  <button 
                    onClick={() => setExpandedLink(expandedLink === link.label ? null : link.label)}
                    className="p-2 hover:bg-soft rounded-md transition-colors"
                  >
                    <ChevronDown className={cn("h-4 w-4 transition-transform", expandedLink === link.label && "rotate-180")} />
                  </button>
                )}
              </div>
              
              {link.hasMega && expandedLink === link.label && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="pl-4 mt-2 space-y-2 overflow-hidden">
                  {(link.children ?? []).map((child) => (
                    <Link key={child.href} href={child.href} className="block text-xs text-muted-foreground uppercase tracking-wider py-1 hover:text-foreground" onClick={onClose}>
                      {child.label}
                    </Link>
                  ))}
                  {(link.children ?? []).length === 0 && (
                    <Link href={link.href} className="block text-xs text-muted-foreground uppercase tracking-wider py-1 hover:text-foreground" onClick={onClose}>
                      View All
                    </Link>
                  )}
                </motion.div>
              )}
            </div>
          ))}
        </nav>
      </motion.div>
    </div>
  );
}