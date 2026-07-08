import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@/components/layout/Container";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import WishlistGrid from "./_components/WishlistGrid";

export const metadata: Metadata = {
  title: "My Wishlist — Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return (
    <Container className="py-8">
      <h1 className="text-2xl font-display font-normal mb-6">My Wishlist</h1>
      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        }
      >
        <WishlistGrid />
      </Suspense>
    </Container>
  );
}
