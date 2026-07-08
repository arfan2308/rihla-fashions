import type { Metadata } from "next";
import Container from "@/components/layout/Container";
import AddressesClient from "./_components/AddressesClient";

export const metadata: Metadata = {
  title: "My Addresses — Rihla Fashion",
  robots: { index: false, follow: false },
};

export default function AddressesPage() {
  return (
    <Container className="py-8 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-normal text-foreground">My Addresses</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your saved delivery addresses.
        </p>
      </div>
      <AddressesClient />
    </Container>
  );
}
