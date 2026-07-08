"use client";

import { useState, useCallback } from "react";
import { useAuth } from "@/features/auth/useAuth";

export interface AppliedCoupon {
  couponId: string;
  code: string;
  type: string;
  discount: number;
  freeShipping: boolean;
}

export function useCoupon(subtotal: number) {
  const { user } = useAuth();
  const [applied, setApplied] = useState<AppliedCoupon | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback(async (code: string) => {
    if (!code.trim()) { setError("Enter a coupon code"); return; }
    if (!user) { setError("Sign in to apply a coupon"); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), subtotal }),
      });
      const data = await res.json() as { success: boolean; data?: AppliedCoupon; error?: string };
      if (!res.ok || !data.success) {
        setError(data.error ?? "Invalid coupon code");
        return;
      }
      setApplied(data.data!);
    } catch {
      setError("Failed to validate coupon. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user, subtotal]);

  const remove = useCallback(() => {
    setApplied(null);
    setError(null);
  }, []);

  return {
    applied,
    loading,
    error,
    apply,
    remove,
    discount: applied?.discount ?? 0,
    freeShipping: applied?.freeShipping ?? false,
  };
}
