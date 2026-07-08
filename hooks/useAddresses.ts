"use client";

import { useCallback, useEffect, useState } from "react";

export interface Address {
  id: string;
  label: string | null;
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface UseAddressesReturn {
  addresses: Address[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  create: (input: Partial<Address>) => Promise<void>;
  update: (id: string, input: Partial<Address>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  setDefault: (id: string) => Promise<void>;
}

export function useAddresses(): UseAddressesReturn {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/addresses");
      if (res.status === 401) { setAddresses([]); return; }
      if (!res.ok) throw new Error("Failed to load addresses");
      const data = await res.json() as { success: boolean; data: Address[] };
      setAddresses(data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load addresses");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const create = useCallback(async (input: Partial<Address>) => {
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed" })) as { error?: string; issues?: Record<string, string[]> };
      const msg = err.error ?? "Failed to create address";
      throw Object.assign(new Error(msg), { issues: err.issues });
    }
    await refresh();
  }, [refresh]);

  const update = useCallback(async (id: string, input: Partial<Address>) => {
    const res = await fetch(`/api/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: "Failed" })) as { error?: string; issues?: Record<string, string[]> };
      const msg = err.error ?? "Failed to update address";
      throw Object.assign(new Error(msg), { issues: err.issues });
    }
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    const res = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete address");
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefault = useCallback(async (id: string) => {
    const res = await fetch(`/api/addresses/${id}/set-default`, { method: "PATCH" });
    if (!res.ok) throw new Error("Failed to set default address");
    await refresh();
  }, [refresh]);

  return { addresses, loading, error, refresh, create, update, remove, setDefault };
}
