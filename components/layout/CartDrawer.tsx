"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { X, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/features/cart/useCart";

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);
}

export default function CartDrawer({ isOpen: _isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { items, count, subtotal, remove } = useCart();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = "unset"; };
  }, []);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.35, ease: "circOut" }}
        className="absolute inset-y-0 right-0 w-full max-w-md bg-background border-l border-border shadow-2xl flex flex-col z-10"
      >
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="text-sm font-display font-normal uppercase tracking-wider">
              Shopping Cart {count > 0 && <span className="text-muted-foreground font-light">({count})</span>}
            </h2>
          </div>
          <button onClick={onClose} aria-label="Close Cart Menu"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="p-6 flex flex-col items-center justify-center text-center h-full">
              <ShoppingBag className="h-10 w-10 text-muted-foreground stroke-[1] mb-4" />
              <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">Your cart is empty</p>
              <Button variant="outline" className="mt-4 text-xs uppercase tracking-widest" onClick={onClose}>Continue Browsing</Button>
            </div>
          ) : (
            <ul className="divide-y divide-border px-4">
              {items.map((item) => {
                const displayPrice = item.salePrice != null && item.salePrice < item.price ? item.salePrice : item.price;
                return (
                  <li key={item.id} className="flex gap-3 py-4">
                    <Link href={`/product/${item.slug}`} onClick={onClose} className="relative h-20 w-16 shrink-0 overflow-hidden bg-muted rounded">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="h-full flex items-center justify-center text-[10px] text-muted-foreground">No img</div>
                      )}
                    </Link>
                    <div className="flex flex-1 flex-col min-w-0 gap-0.5">
                      <Link href={`/product/${item.slug}`} onClick={onClose} className="text-xs font-medium line-clamp-2 hover:underline">{item.name}</Link>
                      {Object.keys(item.attributes ?? {}).length > 0 && (
                        <p className="text-[10px] text-muted-foreground">{Object.entries(item.attributes).map(([k, v]) => `${k}: ${v}`).join(" · ")}</p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-1">
                        <span className="text-xs font-semibold">{formatPrice(displayPrice)} × {item.quantity}</span>
                        <button onClick={() => remove(item.id)} aria-label="Remove" className="text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="p-4 border-t border-border bg-soft space-y-3">
          <div className="flex justify-between text-xs font-medium uppercase tracking-widest">
            <span>Estimated Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <Button asChild className="w-full py-6 uppercase tracking-widest text-xs">
            <Link href="/cart" onClick={onClose}>View Cart & Checkout</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}