"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import HeaderTopBar from "./HeaderTopBar";
import HeaderNav from "./HeaderNav";
import HeaderActions from "./HeaderActions";
import MobileMenu from "./MobileMenu";
import SearchDrawer from "./SearchDrawer";
import CartDrawer from "./CartDrawer";

export interface NavLink {
  label: string;
  href: string;
  hasMega?: boolean;
  isHighlight?: boolean;
  children?: { label: string; href: string }[];
}

interface HeaderProps {
  navLinks?: NavLink[];
}

export default function Header({ navLinks = [] }: HeaderProps) {
  const pathname = usePathname();
  const { scrollY } = useScroll();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setIsScrolled(latest > 20);

    if (latest > 150 && latest > previous) {
      setIsHeaderVisible(false);
    } else {
      setIsHeaderVisible(true);
    }
  });

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setIsCartOpen(false);
  }, [pathname]);

  const toggleMobileMenu = useCallback(() => setIsMobileMenuOpen((prev) => !prev), []);
  const toggleSearch = useCallback(() => setIsSearchOpen((prev) => !prev), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  return (
    <>
      <HeaderTopBar />

      <motion.header
        variants={{
          visible: { y: 0 },
          hidden: { y: "-100%" },
        }}
        animate={isHeaderVisible ? "visible" : "hidden"}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={cn(
          "sticky top-0 z-40 bg-background transition-all duration-300",
          isScrolled
            ? "backdrop-blur-md bg-background/95 border-b border-border shadow-sm"
            : "bg-background border-b border-border/50"
        )}
      >
        {/* ---------- TOP ROW ---------- */}
        <div className="border-b border-border/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative flex h-20 items-center justify-center">

              {/* Mobile Menu */}
              <div className="absolute left-0 lg:hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleMobileMenu}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </div>

              {/* Logo */}
              <Link href="/" className="flex items-center justify-center">
                <Image
                  src="/rihla-logo.png"
                  alt="Rihla Fashion Logo"
                  width={isScrolled ? 130 : 160}
                  height={isScrolled ? 40 : 52}
                  priority
                  className="object-contain transition-all duration-300"
                />
              </Link>

              {/* Right Actions */}
              <div className="absolute right-0 flex items-center">
                <HeaderActions
                  onSearchOpen={toggleSearch}
                  onCartOpen={toggleCart}
                />
              </div>

            </div>
          </div>
        </div>

        {/* ---------- NAVIGATION ---------- */}
        <div className="hidden lg:block">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-14 items-center justify-center">
              <HeaderNav
                links={navLinks}
                pathname={pathname}
                alignMega="center"
              />
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <MobileMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
            links={navLinks}
          />
        )}

        {isSearchOpen && (
          <SearchDrawer
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
          />
        )}

        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}