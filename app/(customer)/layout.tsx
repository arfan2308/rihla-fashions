import type { ReactNode } from "react";
import HeaderWrapper from "@/components/layout/HeaderWrapper";
import Footer from "@/components/layout/Footer";
import MobileNav from "@/components/layout/MobileNav";
import { WishlistProvider } from "@/features/wishlist/WishlistContext";
import { CartProvider } from "@/features/cart/CartContext";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <WishlistProvider>
      <CartProvider>
        <HeaderWrapper />
        <main className="min-h-[60vh] pb-16 sm:pb-0">{children}</main>
        <Footer />
        <MobileNav />
      </CartProvider>
    </WishlistProvider>
  );
}
