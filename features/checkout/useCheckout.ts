"use client";

import { useCallback, useState } from "react";
import { useCoupon } from "@/features/cart/useCoupon";
import { useCart } from "@/features/cart/useCart";

export type CheckoutStep = 1 | 2;

export function useCheckout() {
  const { subtotal } = useCart();
  const coupon = useCoupon(subtotal);

  const [step, setStepRaw] = useState<CheckoutStep>(1);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const goToStep = useCallback((target: CheckoutStep) => {
    if (target === 2 && !selectedAddressId) { setError("Please select a delivery address"); return; }
    setStepRaw(target);
    setError(null);
  }, [selectedAddressId]);

  const continueToReview = useCallback(() => {
    if (!selectedAddressId) { setError("Please select a delivery address"); return; }
    setStepRaw(2);
    setError(null);
  }, [selectedAddressId]);

  return {
    step,
    goToStep,
    selectedAddressId,
    setSelectedAddressId,
    coupon,
    error,
    clearError: () => setError(null),
    continueToReview,
  };
}
