"use client";

import { useState } from "react";
import { MapPin, Star, Pencil, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddressForm from "./AddressForm";
import type { Address } from "@/hooks/useAddresses";

interface AddressListProps {
  addresses: Address[];
  onAdd: (data: Partial<Address>) => Promise<void>;
  onUpdate: (id: string, data: Partial<Address>) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  onSetDefault: (id: string) => Promise<void>;
}

type Mode = { type: "idle" } | { type: "add" } | { type: "edit"; address: Address };

function AddressCard({
  address,
  onEdit,
  onRemove,
  onSetDefault,
}: {
  address: Address;
  onEdit: () => void;
  onRemove: () => void;
  onSetDefault: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const [defaulting, setDefaulting] = useState(false);

  async function handleRemove() {
    if (!confirm("Delete this address?")) return;
    setRemoving(true);
    try { await onRemove(); } finally { setRemoving(false); }
  }

  async function handleSetDefault() {
    setDefaulting(true);
    try { await onSetDefault(); } finally { setDefaulting(false); }
  }

  return (
    <div className={`relative rounded-xl border p-4 transition-colors ${address.isDefault ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
      {address.isDefault && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
          <Star className="h-2.5 w-2.5 fill-current" /> Default
        </span>
      )}

      <div className="flex items-start gap-3">
        <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">{address.name}</span>
            {address.label && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">{address.label}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{address.phone}</p>
          <p className="text-sm text-foreground">
            {address.line1}{address.line2 ? `, ${address.line2}` : ""}
          </p>
          <p className="text-sm text-foreground">
            {address.city}, {address.state} — {address.pincode}
          </p>
          <p className="text-sm text-muted-foreground">{address.country}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-2 flex-wrap">
        {!address.isDefault && (
          <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={handleSetDefault} disabled={defaulting}>
            <Star className="h-3 w-3" />{defaulting ? "Updating…" : "Set Default"}
          </Button>
        )}
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={onEdit}>
          <Pencil className="h-3 w-3" /> Edit
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs gap-1 hover:text-destructive hover:border-destructive" onClick={handleRemove} disabled={removing}>
          <Trash2 className="h-3 w-3" />{removing ? "Removing…" : "Delete"}
        </Button>
      </div>
    </div>
  );
}

export default function AddressList({ addresses, onAdd, onUpdate, onRemove, onSetDefault }: AddressListProps) {
  const [mode, setMode] = useState<Mode>({ type: "idle" });

  if (mode.type === "add") {
    return (
      <div className="rounded-xl border border-border p-6">
        <h3 className="text-base font-semibold mb-4">Add New Address</h3>
        <AddressForm
          onSubmit={async (data) => { await onAdd(data); setMode({ type: "idle" }); }}
          onCancel={() => setMode({ type: "idle" })}
          submitLabel="Add Address"
        />
      </div>
    );
  }

  if (mode.type === "edit") {
    const addr = mode.address;
    return (
      <div className="rounded-xl border border-border p-6">
        <h3 className="text-base font-semibold mb-4">Edit Address</h3>
        <AddressForm
          initial={addr}
          onSubmit={async (data) => { await onUpdate(addr.id, data); setMode({ type: "idle" }); }}
          onCancel={() => setMode({ type: "idle" })}
          submitLabel="Update Address"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <AddressCard
            key={addr.id}
            address={addr}
            onEdit={() => setMode({ type: "edit", address: addr })}
            onRemove={() => onRemove(addr.id)}
            onSetDefault={() => onSetDefault(addr.id)}
          />
        ))}
      </div>

      <Button
        variant="outline"
        className="gap-2"
        onClick={() => setMode({ type: "add" })}
      >
        <Plus className="h-4 w-4" /> Add New Address
      </Button>
    </div>
  );
}
