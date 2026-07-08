"use client";

import { cn } from "@/lib/utils";

interface Variant {
  id: string;
  sku: string;
  attributes: Record<string, string>;
  stockQuantity: number;
  reservedQuantity: number;
  isActive: boolean;
  price?: number | null;
  salePrice?: number | null;
}

interface VariantSelectorProps {
  variants: Variant[];
  selected: string | null;
  onSelect: (variantId: string) => void;
}

export default function VariantSelector({ variants, selected, onSelect }: VariantSelectorProps) {
  const activeVariants = variants.filter((v) => v.isActive);
  if (!activeVariants.length) return null;

  const attrKeys = Array.from(
    new Set(activeVariants.flatMap((v) => Object.keys(v.attributes)))
  );

  // No attribute keys = single default variant, nothing to show
  if (attrKeys.length === 0) return null;

  const selectedVariant = activeVariants.find((v) => v.id === selected) ?? null;

  function getAttrValues(key: string): string[] {
    return Array.from(new Set(activeVariants.map((v) => v.attributes[key]).filter(Boolean)));
  }

  /**
   * A value is "available" if there exists an active variant that:
   *  - has attributes[key] === value
   *  - has stock for the selected values of ALL other attribute keys
   *
   * For single-attribute products this is a simple stock check.
   * For multi-attribute (Size+Color) this respects the current partial selection.
   */
  function isAvailable(key: string, value: string): boolean {
    const otherSelections = attrKeys
      .filter((k) => k !== key)
      .map((k) => ({ k, v: selectedVariant?.attributes[k] }))
      .filter((x) => x.v != null) as { k: string; v: string }[];

    return activeVariants.some((variant) => {
      if (variant.attributes[key] !== value) return false;
      // Must also satisfy current selections for other keys (if any)
      const otherMatch = otherSelections.every(
        ({ k, v }) => variant.attributes[k] === v
      );
      return otherMatch && variant.stockQuantity - variant.reservedQuantity > 0;
    });
  }

  /**
   * When the user clicks key=X, value=Y:
   *  Build target attrs = { ...currentSelection, [X]: Y }
   *  Find the variant that matches ALL target attrs exactly.
   *  If none found (e.g. new combination), find the best partial match.
   */
  function handleAttrClick(key: string, value: string) {
    const currentAttrs = selectedVariant?.attributes ?? {};
    const target = { ...currentAttrs, [key]: value };

    // Exact match on all attr keys
    const exact = activeVariants.find((v) =>
      attrKeys.every((k) => v.attributes[k] === target[k])
    );
    if (exact) { onSelect(exact.id); return; }

    // Fallback: match the clicked key + as many other keys as possible
    const best = activeVariants
      .filter((v) => v.attributes[key] === value && v.stockQuantity - v.reservedQuantity > 0)
      .sort((a, b) => {
        const aMatches = attrKeys.filter((k) => k !== key && a.attributes[k] === target[k]).length;
        const bMatches = attrKeys.filter((k) => k !== key && b.attributes[k] === target[k]).length;
        return bMatches - aMatches;
      })[0];
    if (best) onSelect(best.id);
  }

  return (
    <div className="space-y-4">
      {attrKeys.map((key) => (
        <div key={key} className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            {key}
            {selectedVariant?.attributes[key] && (
              <span className="ml-2 font-normal text-muted-foreground">
                : {selectedVariant.attributes[key]}
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {getAttrValues(key).map((val) => {
              const available = isAvailable(key, val);
              const isSelected = selectedVariant?.attributes[key] === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => available && handleAttrClick(key, val)}
                  disabled={!available}
                  className={cn(
                    "relative min-w-[44px] rounded border px-3 py-1.5 text-sm transition-all",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : available
                      ? "border-border hover:border-primary text-foreground"
                      : "border-border/50 text-muted-foreground cursor-not-allowed",
                    !available &&
                      "after:absolute after:inset-0 after:bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(0,0,0,0.05)_4px,rgba(0,0,0,0.05)_5px)] after:rounded"
                  )}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
