"use client";

import Link from "next/link";
import { XCircle, RefreshCw, Home, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Container from "@/components/layout/Container";
import { useRazorpay } from "@/features/checkout/useRazorpay";
import { useAuth } from "@/features/auth/useAuth";

export default function OrderFailedContent() {
  const razorpay = useRazorpay();
  const { user } = useAuth();

  async function handleRetry() {
    window.location.href = "/checkout";
  }

  return (
    <Container className="py-16 max-w-lg text-center">
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <XCircle className="h-10 w-10 text-destructive" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-display font-normal text-foreground">
            Payment Failed
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Your payment could not be processed. Your cart items are still saved
            and your order reservation is held for 30 minutes.
          </p>
        </div>

        {razorpay.error && (
          <div className="w-full flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/20 px-3 py-2 text-xs text-destructive text-left">
            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            {razorpay.error}
          </div>
        )}

        <div className="w-full rounded-xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground text-left space-y-1.5">
          <p className="font-medium text-foreground text-xs uppercase tracking-wide">
            What happened?
          </p>
          <p>
            Payments can fail due to insufficient funds, card issuer decline, or
            network issues. No money has been charged.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          {user && (
            <Button
              className="flex-1 gap-2"
              disabled={razorpay.loading}
              onClick={() => void handleRetry()}
            >
              <RefreshCw className="h-4 w-4" />
              {razorpay.loading ? "Redirecting..." : "Retry Payment"}
            </Button>
          )}

          <Button asChild variant="outline" className="flex-1 gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Need help?{" "}
          <Link
            href="/contact"
            className="text-primary hover:underline underline-offset-2"
          >
            Contact support
          </Link>
        </p>
      </div>
    </Container>
  );
}