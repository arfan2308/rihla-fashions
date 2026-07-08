"use client";

import React from "react";
import { Search, Heart, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/features/wishlist/useWishlist";
import { useCart } from "@/features/cart/useCart";
import AccountDropdown from "./AccountDropdown";

interface HeaderActionsProps {
  onSearchOpen: () => void;
  onCartOpen: () => void;
}

export default function HeaderActions({ onSearchOpen, onCartOpen }: HeaderActionsProps) {
  const { count: wishlistCount } = useWishlist();
  const { count: cartCount } = useCart();

  return (
    <div className="flex items-center gap-1 z-10">
      <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground" onClick={onSearchOpen} aria-label="Open Search">
        <Search className="h-[21px] w-[21px] stroke-[1.25]" />
      </Button>

      <AccountDropdown />

      <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground relative hidden sm:flex" asChild>
        <a href="/wishlist" aria-label="Open Wishlist">
          <Heart className="h-[21px] w-[21px] stroke-[1.25]" />
          {wishlistCount > 0 && (
            <motion.span 
              initial={{ scale: 0.4 }} 
              animate={{ scale: 1 }} 
              key={wishlistCount}
              className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-medium text-primary-foreground"
            >
              {wishlistCount}
            </motion.span>
          )}
        </a>
      </Button>

      <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground relative" onClick={onCartOpen} aria-label="Open Cart View">
        <ShoppingCart className="h-[21px] w-[21px] stroke-[1.25]" />
        {cartCount > 0 && (
          <motion.span 
            initial={{ scale: 0.4 }} 
            animate={{ scale: 1 }} 
            key={cartCount}
            className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] font-medium text-primary-foreground"
          >
            {cartCount > 9 ? "9+" : cartCount}
          </motion.span>
        )}
      </Button>
    </div>
  );
}