// AccountDropdown.tsx
"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/useAuth";

export default function AccountDropdown() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const initial = useMemo(() => {
    if (!user) return "";
    const source = user.name?.trim() || user.email?.trim() || "";
    return source.charAt(0).toUpperCase();
  }, [user]);

  if (!isAuthenticated) {
    return (
      <div
        className="relative hidden sm:block"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <Button variant="ghost" size="icon" className="h-10 w-10 text-foreground" asChild>
          <Link href="/account" aria-label="Account Access Portal">
            <User className="h-[21px] w-[21px] stroke-[1.25]" />
          </Link>
        </Button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute right-0 top-full w-56 bg-background border border-border shadow-xl py-2 z-50 rounded-md"
            >
              <div className="px-4 py-2.5 border-b border-border">
                <p className="text-xs text-muted-foreground">Welcome to Luxury</p>
                <p className="text-sm font-medium truncate">Sign in to your account</p>
              </div>
              <div className="p-1 space-y-0.5">
                <Link href="/login" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">Login</Link>
                <Link href="/register" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">Register</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className="relative hidden sm:block"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        aria-label="Account menu"
        className="flex h-10 w-10 items-center justify-center rounded-full text-primary-foreground font-medium uppercase transition-all duration-200 hover:ring-2 hover:ring-offset-2 hover:ring-offset-background focus:outline-none overflow-hidden"
        style={{ backgroundColor: "var(--primary)" }}
      >
        {user?.avatar ? (
          <Image
            src={user.avatar}
            alt={user.name || user.email}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
            unoptimized
          />
        ) : (
          initial
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute right-0 top-full w-56 bg-background border border-border shadow-xl py-2 z-50 rounded-md"
          >
            <div className="px-4 py-2.5 border-b border-border">
              <p className="text-xs text-muted-foreground">Welcome back</p>
              <p className="text-sm font-medium truncate">{user?.name || user?.email}</p>
            </div>
            <div className="p-1 space-y-0.5">
              <Link href="/account" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">My Profile</Link>
              <Link href="/account/orders" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">My Orders</Link>
              <Link href="/wishlist" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">Wishlist</Link>
              <Link href="/account/addresses" className="block px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors">Saved Addresses</Link>
              <button
                onClick={() => logout()}
                className="block w-full text-left px-3 py-2 text-xs uppercase font-medium hover:bg-muted rounded transition-colors text-destructive"
              >
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}