"use client";

import { MapPin } from "lucide-react";
import { useAddresses } from "@/hooks/useAddresses";
import AddressList from "@/components/address/AddressList";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import EmptyState from "@/components/common/EmptyState";

export default function AddressesClient() {
  const { addresses, loading, error, create, update, remove, setDefault } = useAddresses();

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        {error}
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="space-y-6">
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add a delivery address to speed up your checkout experience."
        />
        <AddressList
          addresses={[]}
          onAdd={create}
          onUpdate={update}
          onRemove={remove}
          onSetDefault={setDefault}
        />
      </div>
    );
  }

  return (
    <AddressList
      addresses={addresses}
      onAdd={create}
      onUpdate={update}
      onRemove={remove}
      onSetDefault={setDefault}
    />
  );
}
