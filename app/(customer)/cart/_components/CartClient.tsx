"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/features/cart/useCart";
import { useCartMerge } from "@/features/cart/useCartMerge";
import CartItemRow from "@/components/cart/CartItemRow";
import CartSummary from "@/components/cart/CartSummary";
import EmptyState from "@/components/common/EmptyState";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export default function CartClient() {
  useCartMerge();
  const { items, count, subtotal, loading, updateQty, remove, clear } = useCart();

  if (loading) {
    return (
      <div className="w-full py-32 flex flex-col items-center justify-center space-y-4 animate-fade-in">
        <div className="relative flex items-center justify-center w-12 h-12">
          {/* Subtle concentric high-end loading rings */}
          <div className="absolute inset-0 border border-border rounded-full animate-ping opacity-25" />
          <LoadingSpinner size="lg" />
        </div>
        <p className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground animate-pulse">
          Retrieving Your Edit...
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 animate-fade-in">
        <div className="p-1 bg-soft rounded-sm border border-border shadow-sm [&_a]:bg-foreground [&_a]:text-background [&_a]:rounded-xs [&_a]:text-xs [&_a]:tracking-[0.15em] [&_a]:uppercase [&_a]:px-6 [&_a]:py-3.5 [&_a]:transition-all [&_a]:duration-300 hover:[&_a]:bg-foreground/90">
          <EmptyState
            icon={ShoppingBag}
            title="Your Shopping Bag is Empty"
            description="Your curated pieces will appear here once selected. Explore our current season edits to begin."
            action={{ label: "Explore Collections", href: "/" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 max-w-7xl mx-auto animate-fade-in pb-24">
      
      {/* 1. Premium Editorial Cart Header Banner */}
      <div className="border-b border-border pb-8 pt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <ShoppingBag className="w-4 h-4 stroke-[1.2]" />
            <span className="text-[10px] font-medium tracking-[0.25em] uppercase">Order Registry</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-foreground font-display">
            Shopping Cart
          </h1>
          <p className="text-xs text-muted-foreground font-light tracking-wide max-w-md">
            Review your selected artifacts and custom modifications before proceeding to secure checkout.
          </p>
        </div>
        
        {/* Item Counter Pill */}
        <div className="inline-flex items-center text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground bg-soft border border-border/60 px-4 py-2.5 rounded-xs self-start md:self-auto">
          {count} {count === 1 ? "Selected Item" : "Selected Items"}
        </div>
      </div>

      {/* 2. Premium Grid Shopping Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
        
        {/* Left Workspace Panel: Cart Item List Box */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="flex items-center justify-between pb-2">
            <h2 className="text-[11px] font-medium tracking-[0.2em] uppercase text-foreground">
              Your Manifest ({count})
            </h2>
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground underline underline-offset-4 hover:text-destructive transition-colors duration-300"
            >
              <Trash2 className="w-3 h-3 stroke-[1.5]" />
              Clear Cart
            </button>
          </div>

          {/* Cart Rows Display Container */}
          <div className="rounded-xs border border-border/80 bg-background/50 backdrop-blur-xs divide-y divide-border px-4 sm:px-6 shadow-sm transition-all duration-300 [&>div]:py-6">
            {items.map((item) => (
              <div key={item.id} className="group relative hover:bg-soft/30 transition-colors duration-300 -mx-4 sm:-mx-6 px-4 sm:px-6">
                <CartItemRow
                  item={item}
                  onUpdateQty={updateQty}
                  onRemove={remove}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Workspace Panel: Sticky Luxury Checkout Terminal Summary */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-8 group">
          <div className="rounded-xs border border-border bg-soft/50 p-6 sm:p-8 shadow-sm transition-all duration-500 hover:border-border/80 hover:bg-soft/80 [&_button]:bg-foreground [&_button]:text-background [&_button]:rounded-xs [&_button]:text-xs [&_button]:tracking-[0.2em] [&_button]:uppercase [&_button]:py-4 [&_button]:transition-all [&_button]:duration-300 hover:[&_button]:bg-foreground/90">
            <div className="text-[10px] font-medium tracking-[0.25em] uppercase text-muted-foreground block mb-6 border-b border-border pb-3">
              Summary Calculation
            </div>
            <CartSummary subtotal={subtotal} itemCount={count} />
          </div>
          
          {/* Micro Assurance Accent Layer */}
          <div className="mt-4 px-2 flex items-center justify-between text-[9px] tracking-widest text-muted-foreground font-light uppercase">
            <span>Complimentary Premium Wrap</span>
            <span>Insured Global Logistics</span>
          </div>
        </div>

      </div>
    </div>
  );
}