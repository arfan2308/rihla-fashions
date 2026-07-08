"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

interface OpenCheckoutOptions {
  addressId: string;
  couponCode?: string | null;
  userName: string;
  userEmail: string;
  userPhone?: string;
}

export function useRazorpay() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCheckout = useCallback(async ({ addressId, couponCode, userName, userEmail, userPhone }: OpenCheckoutOptions) => {
    setLoading(true);
    setError(null);

    try {
      // ── Step 1: Initiate checkout session (both modes) ──────────────────────
      const initRes = await fetch("/api/checkout/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addressId, couponCode: couponCode ?? null }),
      });
      const initData = await initRes.json() as {
        success: boolean;
        error?: string;
        data?: { razorpayOrderId: string; amount: number; currency: string; keyId: string; sessionId: string };
      };

      if (!initRes.ok || !initData.success || !initData.data) {
        throw new Error(initData.error ?? "Failed to initiate payment");
      }

      const { razorpayOrderId, amount, currency, keyId } = initData.data;

      // ── Step 2: Verify script loaded and open modal ──────────────────────────
      if (typeof window === "undefined") {
        throw new Error("Payment gateway not available. Please try again.");
      }

      // Wait for Razorpay script to be available (loaded by next/script)
      const maxWaitTime = 5000; // 5 seconds max wait
      const startTime = Date.now();
      
      while (typeof window.Razorpay === "undefined") {
        if (Date.now() - startTime > maxWaitTime) {
          throw new Error("Payment gateway is loading. Please try again in a moment.");
        }
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: keyId,
          amount,
          currency,
          name: "Rihla Fashion",
          description: "Order Payment",
          order_id: razorpayOrderId,
          handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
            try {
              const verifyRes = await fetch("/api/checkout/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json() as { success: boolean; data?: { orderId: string }; error?: string };
              if (!verifyRes.ok || !verifyData.success || !verifyData.data) {
                reject(new Error(verifyData.error ?? "Payment verification failed"));
                return;
              }
              router.push(`/order/success?orderId=${verifyData.data.orderId}`);
              resolve();
            } catch (verifyErr) {
              reject(verifyErr);
            }
          },
          prefill: { name: userName, email: userEmail, contact: userPhone },
          theme: { color: "#c0392b" },
          retry: { enabled: true, max_count: 4 },
          timeout: 900, // 15 minutes timeout as per Razorpay best practices
          config: {
            display: {
              language: "en", // Default to English
            },
          },
          modal: {
            ondismiss: () => {
              reject(new Error("Payment cancelled"));
            },
            escape: true,
            confirm_close: true,
            backdropclose: false, // Prevent accidental closing by clicking outside
          },
        });
        
        // Handle payment failures as per Razorpay documentation
        rzp.on('payment.failed', function (response: {
          error: {
            code: string;
            description: string;
            source: string;
            step: string;
            reason: string;
            metadata: { order_id: string; payment_id: string };
          };
        }) {
          console.error('Payment failed:', response.error);
          reject(new Error(response.error.description || 'Payment failed'));
        });
        
        rzp.open();
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Payment failed";
      if (msg !== "Payment cancelled") {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  return { openCheckout, loading, error };
}
