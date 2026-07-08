import type { Metadata } from "next";
import { Suspense } from "react";
import OrderFailedContent from "./_components/OrderFailedContent";
import Container from "@/components/layout/Container";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export const metadata: Metadata = {
  title: "Payment Failed — Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function OrderFailedPage() {
  return (
    <Suspense
      fallback={
        <Container className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </Container>
      }
    >
      <OrderFailedContent />
    </Suspense>
  );
}
