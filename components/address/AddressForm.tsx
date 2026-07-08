"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Address } from "@/hooks/useAddresses";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu",
  "Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry",
];

interface AddressFormProps {
  initial?: Partial<Address>;
  onSubmit: (data: Partial<Address>) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

function Input({
  id, label, value, onChange, placeholder, error, required, type = "text",
}: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; error?: string; required?: boolean; type?: string }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default function AddressForm({ initial = {}, onSubmit, onCancel, submitLabel = "Save Address" }: AddressFormProps) {
  const [form, setForm] = useState({
    label: initial.label ?? "",
    name: initial.name ?? "",
    phone: initial.phone ?? "",
    line1: initial.line1 ?? "",
    line2: initial.line2 ?? "",
    city: initial.city ?? "",
    state: initial.state ?? "",
    pincode: initial.pincode ?? "",
    country: initial.country ?? "India",
    isDefault: initial.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  function set(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) e.name = "Name must be at least 2 characters";
    if (!/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
    if (!form.line1.trim() || form.line1.length < 5) e.line1 = "Address line 1 must be at least 5 characters";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.state.trim()) e.state = "State is required";
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Enter a valid 6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        line2: form.line2 || undefined,
        label: form.label || undefined,
      });
    } catch (err) {
      const apiErr = err as { issues?: Record<string, string[]>; message?: string };
      if (apiErr.issues) {
        const mapped: Record<string, string> = {};
        for (const [k, v] of Object.entries(apiErr.issues)) mapped[k] = v[0];
        setErrors(mapped);
      } else {
        setServerError(apiErr.message ?? "Failed to save address");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {serverError && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{serverError}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="label" label="Label" value={form.label} onChange={(v) => set("label", v)} placeholder="Home, Work…" error={errors.label} />
        <Input id="name" label="Full Name" value={form.name} onChange={(v) => set("name", v)} placeholder="Recipient name" error={errors.name} required />
      </div>

      <Input id="phone" label="Mobile Number" value={form.phone} onChange={(v) => set("phone", v)} placeholder="10-digit mobile number" error={errors.phone} required type="tel" />
      <Input id="line1" label="Address Line 1" value={form.line1} onChange={(v) => set("line1", v)} placeholder="Flat, House no., Building, Street" error={errors.line1} required />
      <Input id="line2" label="Address Line 2" value={form.line2} onChange={(v) => set("line2", v)} placeholder="Area, Colony, Landmark (optional)" error={errors.line2} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input id="city" label="City" value={form.city} onChange={(v) => set("city", v)} placeholder="City" error={errors.city} required />
        <div className="space-y-1">
          <label htmlFor="state" className="text-sm font-medium text-foreground">
            State<span className="text-destructive ml-0.5">*</span>
          </label>
          <select
            id="state"
            value={form.state}
            onChange={(e) => set("state", e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Select state</option>
            {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {errors.state && <p className="text-xs text-destructive">{errors.state}</p>}
        </div>
        <Input id="pincode" label="Pincode" value={form.pincode} onChange={(v) => set("pincode", v)} placeholder="6-digit pincode" error={errors.pincode} required />
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => set("isDefault", e.target.checked)}
          className="rounded border-border"
        />
        Set as default address
      </label>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={submitting} className="min-w-[120px]">
          {submitting ? "Saving…" : submitLabel}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
