"use client";

import { useState } from "react";
import { MapPin, Star, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddressForm from "@/components/address/AddressForm";
import type { Address } from "@/hooks/useAddresses";
import { cn } from "@/lib/utils";

interface AddressSelectorProps {
  addresses: Address[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (data: Partial<Address>) => Promise<void>;
  loading?: boolean;
}

export default function AddressSelector({
  addresses, selectedId, onSelect, onAdd, loading,
}: AddressSelectorProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleAdd(data: Partial<Address>) {
    setSaving(true);
    try {
      await onAdd(data);
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="rounded-xl border border-border bg-muted/30 h-28 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {addresses.length === 0 && !showAddForm && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No saved addresses. Add one below.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {addresses.map((addr) => {
          const isSelected = selectedId === addr.id;
          return (
            <button
              key={addr.id}
              type="button"
              onClick={() => onSelect(addr.id)}
              className={cn(
                "relative w-full text-left rounded-xl border p-4 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:border-primary/50"
              )}
            >
              {isSelected && (
                <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" />
                </span>
              )}
              {addr.isDefault && (
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  <Star className="h-2.5 w-2.5" /> Default
                </span>
              )}

              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 space-y-0.5 pr-6">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-foreground">{addr.name}</span>
                    {addr.label && (
                      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">{addr.label}</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{addr.phone}</p>
                  <p className="text-xs text-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</p>
                  <p className="text-xs text-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {!showAddForm && (
        <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4" /> Add New Address
        </Button>
      )}

      {showAddForm && (
        <div className="rounded-xl border border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Add New Address</h3>
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
          <AddressForm
            onSubmit={handleAdd}
            onCancel={() => setShowAddForm(false)}
            submitLabel={saving ? "Saving…" : "Add Address"}
          />
        </div>
      )}
    </div>
  );
}
