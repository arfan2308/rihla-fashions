"use client";

import { useEffect, useState, useCallback } from "react";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Badge from "@/components/common/Badge";
import Modal from "@/components/common/Modal";
import { notify } from "@/components/common/Toast";
import { formatDate } from "@/lib/utils";
import {
  Plus, Pencil, PowerOff, Tag, RefreshCw, Search, AlertCircle,
} from "lucide-react";
import type { CouponRow } from "@/services/coupon.service";

const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function CouponValueLabel({ row }: { row: CouponRow }) {
  if (row.type === "PERCENTAGE") {
    return (
      <span>
        <span className="font-semibold">{row.value}%</span>
        {row.maxDiscount && <span className="text-xs text-muted-foreground ml-1">(cap {fmt.format(row.maxDiscount)})</span>}
      </span>
    );
  }
  if (row.type === "FIXED") return <span className="font-semibold">{fmt.format(row.value)} off</span>;
  return <span className="font-semibold text-success">Free Shipping</span>;
}

function usageLabel(row: CouponRow) {
  return row.usageLimit ? `${row.usageCount} / ${row.usageLimit}` : `${row.usageCount} uses`;
}

const typeVariant: Record<string, "info" | "success" | "warning"> = {
  PERCENTAGE: "info", FIXED: "warning", FREESHIPPING: "success",
};

interface FormState {
  code: string;
  type: "PERCENTAGE" | "FIXED" | "FREESHIPPING";
  value: string;
  minOrderAmount: string;
  maxDiscount: string;
  usageLimit: string;
  isActive: boolean;
  startsAt: string;
  expiresAt: string;
}

const emptyForm: FormState = {
  code: "", type: "PERCENTAGE", value: "", minOrderAmount: "", maxDiscount: "",
  usageLimit: "", isActive: true, startsAt: "", expiresAt: "",
};

function rowToForm(row: CouponRow): FormState {
  function toLocalInput(d: Date | null): string {
    if (!d) return "";
    const dt = new Date(d);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
  }
  return {
    code: row.code,
    type: row.type,
    value: String(row.value),
    minOrderAmount: row.minOrderAmount != null ? String(row.minOrderAmount) : "",
    maxDiscount: row.maxDiscount != null ? String(row.maxDiscount) : "",
    usageLimit: row.usageLimit != null ? String(row.usageLimit) : "",
    isActive: row.isActive,
    startsAt: toLocalInput(row.startsAt),
    expiresAt: toLocalInput(row.expiresAt),
  };
}

function toISOOrEmpty(localDt: string): string | null {
  if (!localDt) return null;
  return new Date(localDt).toISOString();
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CouponRow | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [deactivateTarget, setDeactivateTarget] = useState<CouponRow | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/coupons");
      const data = await res.json() as { success: boolean; data: CouponRow[] };
      if (data.success) setCoupons(data.data);
    } catch { notify.error("Failed to load coupons"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void fetchCoupons(); }, [fetchCoupons]);

  const filtered = coupons.filter((c) => {
    const q = search.toLowerCase();
    return c.code.toLowerCase().includes(q) || c.type.toLowerCase().includes(q);
  });

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(row: CouponRow) {
    setEditTarget(row);
    setForm(rowToForm(row));
    setFormErrors({});
    setModalOpen(true);
  }

  function set(key: keyof FormState, value: string | boolean) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });
  }

  async function handleSave() {
    setSaving(true);
    setFormErrors({});
    const payload = {
      code: form.code.toUpperCase().trim(),
      type: form.type,
      value: parseFloat(form.value),
      minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : null,
      maxDiscount: form.maxDiscount ? parseFloat(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? parseInt(form.usageLimit) : null,
      isActive: form.isActive,
      startsAt: toISOOrEmpty(form.startsAt),
      expiresAt: toISOOrEmpty(form.expiresAt),
    };

    try {
      const url = editTarget ? `/api/admin/coupons/${editTarget.id}` : "/api/admin/coupons";
      const method = editTarget ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { success: boolean; error?: string; details?: { fieldErrors: Record<string, string[]> } };
      if (!res.ok || !data.success) {
        if (data.details?.fieldErrors) {
          const errs: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.details.fieldErrors)) errs[k] = v[0] ?? "";
          setFormErrors(errs);
        } else {
          notify.error(data.error ?? "Failed to save coupon");
        }
        return;
      }
      notify.success(editTarget ? "Coupon updated" : "Coupon created");
      setModalOpen(false);
      await fetchCoupons();
    } catch { notify.error("Something went wrong"); }
    finally { setSaving(false); }
  }

  async function handleDeactivate() {
    if (!deactivateTarget) return;
    setDeactivating(true);
    try {
      const res = await fetch(`/api/admin/coupons/${deactivateTarget.id}`, { method: "DELETE" });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) { notify.error(data.error ?? "Failed"); return; }
      notify.success("Coupon deactivated");
      setDeactivateTarget(null);
      await fetchCoupons();
    } catch { notify.error("Something went wrong"); }
    finally { setDeactivating(false); }
  }

  const showMaxDiscount = form.type === "PERCENTAGE";

  return (
    <Container className="py-8">
      <PageHeader
        title="Coupons"
        description="Manage discount codes and their rules."
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> New Coupon
          </Button>
        }
      />

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search code…" className="pl-8 h-8 text-sm" />
        </div>
        <Button size="sm" variant="ghost" onClick={fetchCoupons} disabled={loading} className="h-8">
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />Refresh
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              {["Code", "Type", "Discount", "Min Order", "Usage", "Validity", "Status", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground text-xs uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading && (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">Loading…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  {search ? "No coupons match your search." : "No coupons yet. Create your first coupon."}
                </td>
              </tr>
            )}
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span className="font-mono font-semibold tracking-wider text-foreground">{row.code}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={typeVariant[row.type] ?? "muted"}>
                    {row.type === "FREESHIPPING" ? "FREE SHIP" : row.type}
                  </Badge>
                </td>
                <td className="px-4 py-3"><CouponValueLabel row={row} /></td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {row.minOrderAmount ? fmt.format(row.minOrderAmount) : "—"}
                </td>
                <td className="px-4 py-3 text-xs">
                  <span className={row.usageLimit && row.usageCount >= row.usageLimit ? "text-destructive" : "text-muted-foreground"}>
                    {usageLabel(row)}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
                  {row.startsAt && <p>From {formatDate(row.startsAt)}</p>}
                  {row.expiresAt && <p>Until {formatDate(row.expiresAt)}</p>}
                  {!row.startsAt && !row.expiresAt && <span>—</span>}
                </td>
                <td className="px-4 py-3">
                  {row.isActive ? <Badge variant="success" dot>Active</Badge> : <Badge variant="muted" dot>Inactive</Badge>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" className="h-7 w-7" title="Edit" onClick={() => openEdit(row)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    {row.isActive && (
                      <Button
                        size="icon" variant="ghost"
                        className="h-7 w-7 hover:text-destructive"
                        title="Deactivate"
                        onClick={() => setDeactivateTarget(row)}
                      >
                        <PowerOff className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-2">{filtered.length} coupon{filtered.length !== 1 ? "s" : ""}</p>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? "Edit Coupon" : "New Coupon"}
        footer={
          <div className="flex gap-2 justify-end w-full">
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Coupon"}</Button>
          </div>
        }
      >
        <div className="space-y-4 py-1">
          {/* Code */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Code *</label>
            <Input
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              placeholder="SUMMER20"
              className="font-mono tracking-wider uppercase"
            />
            {formErrors.code && <p className="text-xs text-destructive">{formErrors.code}</p>}
          </div>

          {/* Type + Value */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Type *</label>
              <select
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed (₹)</option>
                <option value="FREESHIPPING">Free Shipping</option>
              </select>
            </div>
            {form.type !== "FREESHIPPING" && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Value * {form.type === "PERCENTAGE" ? "(%)" : "(₹)"}
                </label>
                <Input
                  type="number" min={0} step="0.01"
                  value={form.value}
                  onChange={(e) => set("value", e.target.value)}
                  placeholder={form.type === "PERCENTAGE" ? "10" : "200"}
                />
                {formErrors.value && <p className="text-xs text-destructive">{formErrors.value}</p>}
              </div>
            )}
          </div>

          {/* Max Discount Cap — PERCENTAGE only */}
          {showMaxDiscount && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Max Discount Cap (₹) *</label>
              <Input
                type="number" min={0} step="0.01"
                value={form.maxDiscount}
                onChange={(e) => set("maxDiscount", e.target.value)}
                placeholder="500"
              />
              {formErrors.maxDiscount && <p className="text-xs text-destructive">{formErrors.maxDiscount}</p>}
              <p className="text-xs text-muted-foreground">Maximum amount that can be discounted</p>
            </div>
          )}

          {/* Min Order + Usage Limit */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Min Order (₹)</label>
              <Input
                type="number" min={0} step="0.01"
                value={form.minOrderAmount}
                onChange={(e) => set("minOrderAmount", e.target.value)}
                placeholder="499"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Usage Limit</label>
              <Input
                type="number" min={1} step={1}
                value={form.usageLimit}
                onChange={(e) => set("usageLimit", e.target.value)}
                placeholder="100"
              />
              <p className="text-xs text-muted-foreground">Leave blank for unlimited</p>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Starts At</label>
              <Input type="datetime-local" value={form.startsAt} onChange={(e) => set("startsAt", e.target.value)} className="text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Expires At</label>
              <Input type="datetime-local" value={form.expiresAt} onChange={(e) => set("expiresAt", e.target.value)} className="text-sm" />
              {formErrors.expiresAt && <p className="text-xs text-destructive">{formErrors.expiresAt}</p>}
            </div>
          </div>

          {/* Active toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            <span className="text-sm font-medium">Active</span>
          </label>

          {/* Validation hint */}
          {showMaxDiscount && !form.maxDiscount && (
            <div className="flex items-start gap-2 rounded-md bg-warning/10 border border-warning/20 px-3 py-2">
              <AlertCircle className="h-4 w-4 text-warning-foreground mt-0.5 shrink-0" />
              <p className="text-xs text-warning-foreground/80">Max discount cap is required for PERCENTAGE coupons</p>
            </div>
          )}
        </div>
      </Modal>

      {/* Deactivate confirm */}
      <Modal
        open={!!deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        title="Deactivate Coupon"
        description={`Deactivate "${deactivateTarget?.code}"? Customers will no longer be able to use this code.`}
        footer={
          <div className="flex gap-2 justify-end w-full">
            <Button variant="outline" onClick={() => setDeactivateTarget(null)} disabled={deactivating}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeactivate} disabled={deactivating}>
              {deactivating ? "Deactivating…" : "Deactivate"}
            </Button>
          </div>
        }
      >
        <p className="text-sm text-muted-foreground">The coupon will remain in the database for reporting but will be rejected at checkout.</p>
      </Modal>
    </Container>
  );
}
