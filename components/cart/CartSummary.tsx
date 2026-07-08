"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCoupon } from "@/features/cart/useCoupon";
import CouponInput from "@/components/cart/CouponInput";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_CHARGE = 99;

interface CartSummaryProps {
  subtotal: number;
  itemCount: number;
}

function formatPrice(p: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);
}

export default function CartSummary({ subtotal, itemCount }: CartSummaryProps) {
  const { applied, loading, error, apply, remove, discount, freeShipping } = useCoupon(subtotal);

  const shippingFree = freeShipping || subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = shippingFree ? 0 : SHIPPING_CHARGE;
  const total = Math.max(0, subtotal - discount + shipping);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4 sticky top-24">
      <h2 className="text-base font-semibold text-foreground">Order Summary</h2>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal ({itemCount} item{itemCount !== 1 ? "s" : ""})</span>
          <span className="font-medium text-foreground">{formatPrice(subtotal)}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between text-success">
            <span>Discount ({applied?.code})</span>
            <span className="font-medium">−{formatPrice(discount)}</span>
          </div>
        )}

        {freeShipping && applied && (
          <div className="flex justify-between text-success">
            <span>Shipping ({applied.code})</span>
            <span className="font-medium">FREE</span>
          </div>
        )}

        {!freeShipping && (
          <div className="flex justify-between text-muted-foreground">
            <span>Shipping</span>
            <span className={shippingFree ? "text-success font-medium" : "font-medium text-foreground"}>
              {shippingFree ? "FREE" : formatPrice(SHIPPING_CHARGE)}
            </span>
          </div>
        )}
      </div>

      {!shippingFree && subtotal < FREE_SHIPPING_THRESHOLD && (
        <p className="rounded-md bg-primary/5 px-3 py-2 text-xs text-primary">
          Add {formatPrice(remaining)} more for free shipping
        </p>
      )}

      <div className="border-t border-border pt-3 flex justify-between">
        <span className="font-semibold text-foreground">Total</span>
        <span className="font-semibold text-lg text-foreground">{formatPrice(total)}</span>
      </div>

      <CouponInput
        applied={applied}
        loading={loading}
        error={error}
        onApply={apply}
        onRemove={remove}
      />

      <Button size="lg" className="w-full" asChild>
        <Link href="/checkout">Proceed to Checkout</Link>
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Secure checkout · COD available
      </p>
    </div>
  );
}
