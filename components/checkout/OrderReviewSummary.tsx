"use client";

import Image from "next/image";
import { Package } from "lucide-react";
import CouponInput from "@/components/cart/CouponInput";
import type { CartItem } from "@/features/cart/CartContext";
import type { useCoupon } from "@/features/cart/useCoupon";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_CHARGE = 99;

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

interface OrderReviewSummaryProps {
  items: CartItem[];
  subtotal: number;
  coupon: ReturnType<typeof useCoupon>;
}

export default function OrderReviewSummary({ items, subtotal, coupon }: OrderReviewSummaryProps) {
  const { applied, loading, error, apply, remove, discount, freeShipping } = coupon;
  const shippingFree = freeShipping || subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = shippingFree ? 0 : SHIPPING_CHARGE;
  const total = Math.max(0, subtotal - discount + shipping);

  return (
    <div className="space-y-5">
      {/* Items list */}
      <div className="rounded-xl border border-border bg-card divide-y divide-border">
        {items.map((item) => {
          const effectivePrice = item.salePrice != null ? item.salePrice : item.price;
          const attrs = Object.entries(item.attributes ?? {})
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ");
          return (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="relative h-14 w-14 shrink-0 rounded-md border border-border bg-muted overflow-hidden">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Package className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                {attrs && <p className="text-xs text-muted-foreground">{attrs}</p>}
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <p className="text-sm font-semibold text-foreground shrink-0">
                {fmt.format(effectivePrice * item.quantity)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Coupon */}
      <div>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Coupon Code</p>
        <CouponInput
          applied={applied}
          loading={loading}
          error={error}
          onApply={apply}
          onRemove={remove}
        />
      </div>

      {/* Totals */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-2 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal ({items.length} item{items.length !== 1 ? "s" : ""})</span>
          <span className="font-medium text-foreground">{fmt.format(subtotal)}</span>
        </div>

        {discount > 0 && applied && (
          <div className="flex justify-between text-success">
            <span>Discount ({applied.code})</span>
            <span className="font-medium">−{fmt.format(discount)}</span>
          </div>
        )}

        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span className={shippingFree ? "text-success font-medium" : "font-medium text-foreground"}>
            {shippingFree ? `FREE${freeShipping && applied ? ` (${applied.code})` : ""}` : fmt.format(SHIPPING_CHARGE)}
          </span>
        </div>

        <div className="border-t border-border pt-2 flex justify-between">
          <span className="font-semibold text-foreground">Total</span>
          <span className="font-semibold text-base text-foreground">{fmt.format(total)}</span>
        </div>
      </div>
    </div>
  );
}
