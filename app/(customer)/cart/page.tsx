import type { Metadata } from "next";
import Container from "@/components/layout/Container";
import CartClient from "./_components/CartClient";

export const metadata: Metadata = {
  title: "My Cart — Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <Container className="py-8">
      <CartClient />
    </Container>
  );
}
