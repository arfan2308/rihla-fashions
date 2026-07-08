"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { generateSku } from "@/lib/sku";
import { Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VariantInput } from "@/schemas/product.schema";

// ─── Types ────────────────────────────────────────────────────────────────────

type VariantType = "size" | "color" | "size_color";

interface Row {
  _key: string;
  id?: string;
  labelA?: string; // Size value OR Color value (single-attr modes)
  labelB?: string; // Color value (size_color mode only)
  stock: number;
  threshold: number;
  sku: string;
  price: string;
  isActive: boolean;
}

interface VariantBuilderProps {
  productName: string;
  value: VariantInput[];
  onChange: (variants: VariantInput[]) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uid() { return Math.random().toString(36).slice(2, 8); }

function detectType(variants: VariantInput[]): VariantType {
  if (!variants.length) return "size";
  const keys = Object.keys(variants[0]?.attributes ?? {});
  if (keys.includes("Size") && keys.includes("Color")) return "size_color";
  if (keys.includes("Color")) return "color";
  return "size";
}

function hasRealAttrs(variants: VariantInput[]) {
  return variants.length > 0 && Object.keys(variants[0]?.attributes ?? {}).length > 0;
}

function rowToInput(row: Row, type: VariantType, productName: string): VariantInput {
  let attrs: Record<string, string> = {};
  if (type === "size" && row.labelA) attrs = { Size: row.labelA };
  else if (type === "color" && row.labelA) attrs = { Color: row.labelA };
  else if (type === "size_color") {
    if (row.labelA) attrs.Size = row.labelA;
    if (row.labelB) attrs.Color = row.labelB;
  }
  return {
    id: row.id,
    sku: row.sku.trim() || generateSku(productName, attrs),
    attributes: attrs,
    price: row.price ? Number(row.price) : null,
    salePrice: null,
    stockQuantity: row.stock,
    lowStockThreshold: row.threshold,
    isActive: row.isActive,
  };
}

function initRows(variants: VariantInput[], type: VariantType): Row[] {
  return variants.map((v) => ({
    _key: uid(),
    id: v.id,
    labelA: type === "size" ? v.attributes["Size"] : type === "color" ? v.attributes["Color"] : v.attributes["Size"],
    labelB: type === "size_color" ? v.attributes["Color"] : undefined,
    stock: v.stockQuantity,
    threshold: v.lowStockThreshold,
    sku: v.sku ?? "",
    price: v.price != null ? String(v.price) : "",
    isActive: v.isActive ?? true,
  }));
}

function emitRows(rows: Row[], type: VariantType, productName: string, onChange: (v: VariantInput[]) => void) {
  const valid = rows.filter((r) => {
    if (type === "size_color") return r.labelA && r.labelB;
    return Boolean(r.labelA);
  });
  onChange(valid.map((r) => rowToInput(r, type, productName)));
}

function emitSingle(row: Row, productName: string, onChange: (v: VariantInput[]) => void) {
  onChange([{
    id: row.id,
    sku: row.sku.trim() || generateSku(productName, {}),
    attributes: {},
    price: row.price ? Number(row.price) : null,
    salePrice: null,
    stockQuantity: row.stock,
    lowStockThreshold: row.threshold,
    isActive: true,
  }]);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TagInput({ onAdd }: { onAdd: (val: string) => void }) {
  const [val, setVal] = useState("");
  function commit() {
    const v = val.trim();
    if (v) { onAdd(v); setVal(""); }
  }
  return (
    <div className="flex gap-2">
      <Input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }}
        placeholder="Type and press Enter…"
        className="h-8 text-sm"
      />
      <Button type="button" size="sm" variant="outline" className="h-8" onClick={commit}>
        <Plus className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function VariantBuilder({ productName, value, onChange }: VariantBuilderProps) {
  const [hasVariants, setHasVariants] = useState(() => hasRealAttrs(value));
  const [variantType, setVariantType] = useState<VariantType>(() => detectType(value));

  // Rows for size / color / size_color modes
  const [rows, setRows] = useState<Row[]>(() =>
    hasRealAttrs(value) ? initRows(value, detectType(value)) : []
  );

  // Sizes and colors for size_color matrix
  const [sizes, setSizes] = useState<string[]>(() => {
    if (detectType(value) !== "size_color") return [];
    return Array.from(new Set(value.map((v) => v.attributes["Size"]).filter(Boolean)));
  });
  const [colors, setColors] = useState<string[]>(() => {
    if (detectType(value) !== "size_color") return [];
    return Array.from(new Set(value.map((v) => v.attributes["Color"]).filter(Boolean)));
  });

  // Single variant (no-variant product)
  const [single, setSingle] = useState<Row>(() => {
    const noAttr = value.find((v) => Object.keys(v.attributes ?? {}).length === 0);
    return noAttr
      ? { _key: uid(), id: noAttr.id, stock: noAttr.stockQuantity, threshold: noAttr.lowStockThreshold, sku: noAttr.sku ?? "", price: noAttr.price != null ? String(noAttr.price) : "", isActive: true }
      : { _key: uid(), stock: 0, threshold: 5, sku: "", price: "", isActive: true };
  });

  // ── Helpers ────────────────────────────────────────────────────────────────

  function addRow() {
    const newRow: Row = { _key: uid(), labelA: "", labelB: variantType === "size_color" ? "" : undefined, stock: 0, threshold: 5, sku: "", price: "", isActive: true };
    const next = [...rows, newRow];
    setRows(next);
    emitRows(next, variantType, productName, onChange);
  }

  function removeRow(key: string) {
    const next = rows.filter((r) => r._key !== key);
    setRows(next);
    emitRows(next, variantType, productName, onChange);
  }

  function updateRow(key: string, field: keyof Row, val: unknown) {
    const next = rows.map((r) => r._key === key ? { ...r, [field]: val } : r);
    setRows(next);
    emitRows(next, variantType, productName, onChange);
  }

  function updateSingle(field: keyof Row, val: unknown) {
    const next = { ...single, [field]: val };
    setSingle(next);
    emitSingle(next, productName, onChange);
  }

  // Size+Color matrix regeneration
  function regenerateMatrix(newSizes: string[], newColors: string[]) {
    const next: Row[] = [];
    for (const size of newSizes) {
      for (const color of newColors) {
        const existing = rows.find((r) => r.labelA === size && r.labelB === color);
        next.push(existing ?? { _key: uid(), labelA: size, labelB: color, stock: 0, threshold: 5, sku: "", price: "", isActive: true });
      }
    }
    setRows(next);
    emitRows(next, "size_color", productName, onChange);
  }

  function addSize(val: string) {
    if (!val.trim() || sizes.includes(val.trim())) return;
    const next = [...sizes, val.trim()];
    setSizes(next);
    regenerateMatrix(next, colors);
  }

  function removeSize(val: string) {
    const next = sizes.filter((s) => s !== val);
    setSizes(next);
    regenerateMatrix(next, colors);
  }

  function addColor(val: string) {
    if (!val.trim() || colors.includes(val.trim())) return;
    const next = [...colors, val.trim()];
    setColors(next);
    regenerateMatrix(sizes, next);
  }

  function removeColor(val: string) {
    const next = colors.filter((c) => c !== val);
    setColors(next);
    regenerateMatrix(sizes, next);
  }

  function switchHasVariants(yes: boolean) {
    setHasVariants(yes);
    if (!yes) {
      emitSingle(single, productName, onChange);
    } else {
      emitRows(rows, variantType, productName, onChange);
    }
  }

  function switchType(t: VariantType) {
    setVariantType(t);
    if (t !== "size_color") {
      // Reset to empty rows when changing type
      const next: Row[] = [];
      setRows(next);
      onChange([]);
    } else {
      regenerateMatrix(sizes, colors);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const typeLabel = variantType === "size" ? "Size" : variantType === "color" ? "Color" : "";

  return (
    <div className="space-y-5">
      {/* Has variants toggle */}
      <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
        <input
          id="has-variants"
          type="checkbox"
          checked={hasVariants}
          onChange={(e) => switchHasVariants(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
        />
        <label htmlFor="has-variants" className="text-sm font-medium cursor-pointer select-none">
          This product has variants (Size / Color / etc.)
        </label>
      </div>

      {/* ── No Variants ── */}
      {!hasVariants && (
        <div className="rounded-lg border border-border p-4 space-y-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Single Inventory Record</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Stock *</Label>
              <Input type="number" min={0} value={single.stock} onChange={(e) => updateSingle("stock", Number(e.target.value))} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Low Stock Alert</Label>
              <Input type="number" min={0} value={single.threshold} onChange={(e) => updateSingle("threshold", Number(e.target.value))} className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Price Override (₹)</Label>
              <Input type="number" min={0} step="0.01" value={single.price} onChange={(e) => updateSingle("price", e.target.value)} placeholder="Use base" className="h-8 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">SKU</Label>
              <Input value={single.sku} onChange={(e) => updateSingle("sku", e.target.value)} placeholder="Auto-generated" className="h-8 text-sm font-mono" />
            </div>
          </div>
        </div>
      )}

      {/* ── Has Variants ── */}
      {hasVariants && (
        <div className="space-y-4">
          {/* Variant type picker */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Variant Type</Label>
            <div className="flex gap-2 flex-wrap">
              {(["size", "color", "size_color"] as VariantType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => switchType(t)}
                  className={cn(
                    "rounded-md border px-4 py-1.5 text-sm font-medium transition-colors",
                    variantType === t
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-primary/50"
                  )}
                >
                  {t === "size" ? "Size" : t === "color" ? "Color" : "Size + Color"}
                </button>
              ))}
            </div>
          </div>

          {/* ── Size or Color rows ── */}
          {(variantType === "size" || variantType === "color") && (
            <div className="space-y-2">
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b border-border">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-32">{typeLabel}</th>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-24">Stock *</th>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-24">Low Alert</th>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-28">Price (₹)</th>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground">SKU</th>
                      <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-16">Active</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((row) => (
                      <tr key={row._key}>
                        <td className="px-3 py-2">
                          <Input
                            value={row.labelA ?? ""}
                            onChange={(e) => updateRow(row._key, "labelA", e.target.value)}
                            placeholder={typeLabel}
                            className="h-7 text-xs w-full"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input type="number" min={0} value={row.stock} onChange={(e) => updateRow(row._key, "stock", Number(e.target.value))} className="h-7 text-xs w-20" />
                        </td>
                        <td className="px-3 py-2">
                          <Input type="number" min={0} value={row.threshold} onChange={(e) => updateRow(row._key, "threshold", Number(e.target.value))} className="h-7 text-xs w-20" />
                        </td>
                        <td className="px-3 py-2">
                          <Input type="number" min={0} step="0.01" value={row.price} onChange={(e) => updateRow(row._key, "price", e.target.value)} placeholder="Base" className="h-7 text-xs w-24" />
                        </td>
                        <td className="px-3 py-2">
                          <Input value={row.sku} onChange={(e) => updateRow(row._key, "sku", e.target.value)} placeholder="Auto" className="h-7 text-xs font-mono w-28" />
                        </td>
                        <td className="px-3 py-2">
                          <Switch checked={row.isActive} onCheckedChange={(v) => updateRow(row._key, "isActive", v)} className="scale-75" />
                        </td>
                        <td className="px-2 py-2">
                          <button type="button" onClick={() => removeRow(row._key)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-6 text-center text-xs text-muted-foreground">
                          No {typeLabel.toLowerCase()}s added. Click below to add.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Button type="button" size="sm" variant="outline" className="gap-1.5 h-8 text-xs" onClick={addRow}>
                <Plus className="h-3.5 w-3.5" /> Add {typeLabel}
              </Button>
              {rows.length > 0 && (
                <p className="text-xs text-muted-foreground">{rows.filter(r => r.labelA?.trim()).length} variant{rows.filter(r => r.labelA?.trim()).length !== 1 ? "s" : ""} will be created</p>
              )}
            </div>
          )}

          {/* ── Size + Color ── */}
          {variantType === "size_color" && (
            <div className="space-y-4">
              {/* Sizes */}
              <div className="space-y-2">
                <Label className="text-xs font-medium">Sizes</Label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {sizes.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1 rounded-full bg-muted border border-border px-2.5 py-0.5 text-xs font-medium">
                      {s}
                      <button type="button" onClick={() => removeSize(s)} className="text-muted-foreground hover:text-destructive ml-0.5">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <TagInput onAdd={addSize} />
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <Label className="text-xs font-medium">Colors</Label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {colors.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1 rounded-full bg-muted border border-border px-2.5 py-0.5 text-xs font-medium">
                      {c}
                      <button type="button" onClick={() => removeColor(c)} className="text-muted-foreground hover:text-destructive ml-0.5">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <TagInput onAdd={addColor} />
              </div>

              {/* Auto-generated combinations */}
              {rows.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">{rows.length} combination{rows.length !== 1 ? "s" : ""} — set stock for each:</p>
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 border-b border-border">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground">Size</th>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground">Color</th>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-24">Stock *</th>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-24">Low Alert</th>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground w-28">Price (₹)</th>
                          <th className="px-3 py-2 text-left font-medium text-xs text-muted-foreground">SKU</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {rows.map((row) => (
                          <tr key={row._key} className={cn(!row.isActive && "opacity-50")}>
                            <td className="px-3 py-2 text-xs font-medium">{row.labelA}</td>
                            <td className="px-3 py-2 text-xs font-medium">{row.labelB}</td>
                            <td className="px-3 py-2">
                              <Input type="number" min={0} value={row.stock} onChange={(e) => updateRow(row._key, "stock", Number(e.target.value))} className="h-7 text-xs w-20" />
                            </td>
                            <td className="px-3 py-2">
                              <Input type="number" min={0} value={row.threshold} onChange={(e) => updateRow(row._key, "threshold", Number(e.target.value))} className="h-7 text-xs w-20" />
                            </td>
                            <td className="px-3 py-2">
                              <Input type="number" min={0} step="0.01" value={row.price} onChange={(e) => updateRow(row._key, "price", e.target.value)} placeholder="Base" className="h-7 text-xs w-24" />
                            </td>
                            <td className="px-3 py-2">
                              <Input value={row.sku} onChange={(e) => updateRow(row._key, "sku", e.target.value)} placeholder="Auto" className="h-7 text-xs font-mono w-28" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              {(sizes.length === 0 || colors.length === 0) && (
                <p className="text-xs text-muted-foreground">Add at least one size and one color to generate combinations.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
