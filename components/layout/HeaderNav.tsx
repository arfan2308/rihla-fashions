"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import MegaMenu from "./MegaMenu";
import { AnimatePresence } from "framer-motion";

interface NavLink {
  label: string;
  href: string;
  hasMega?: boolean;
  isHighlight?: boolean;
  children?: { label: string; href: string }[];
}

interface HeaderNavProps {
  links: NavLink[];
  pathname: string;
  alignMega?: "left" | "right" | "center";
}

export default function HeaderNav({ links, pathname, alignMega = "left" }: HeaderNavProps) {
  const [activeMega, setActiveMega] = useState<string | null>(null);

  return (
    <nav 
      className="flex items-center gap-4 xl:gap-6 h-full"
      onMouseLeave={() => setActiveMega(null)}
    >
      {links.map((link) => {
        const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
        return (
          <div
            key={link.href}
            className="h-full flex items-center relative"
            onMouseEnter={() => link.hasMega && setActiveMega(link.label)}
          >
            <Link
              href={link.href}
              className={cn(
                "text-[11px] xl:text-[12px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 relative py-2 whitespace-nowrap",
                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                link.isHighlight && "text-primary font-semibold hover:text-primary/80"
              )}
            >
              {link.label}
              <span className={cn(
                "absolute bottom-0 left-0 h-px bg-foreground transition-all duration-300",
                isActive ? "w-full" : "w-0 group-hover:w-full"
              )} />
            </Link>
            
            {link.hasMega && activeMega === link.label && (
              <div 
                className={cn(
                  "absolute top-full z-50",
                  alignMega === "left" ? "left-0" : alignMega === "right" ? "right-0" : "left-1/2 -translate-x-1/2"
                )}
              >
                <AnimatePresence>
                  <MegaMenu category={link.label} subcategories={link.children ?? []} />
                </AnimatePresence>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}