"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag, X, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppliedCoupon } from "@/features/cart/useCoupon";

interface CouponInputProps {
  applied: AppliedCoupon | null;
  loading: boolean;
  error: string | null;
  onApply: (code: string) => void;
  onRemove: () => void;
}

export default function CouponInput({ applied, loading, error, onApply, onRemove }: CouponInputProps) {
  const [code, setCode] = useState("");

  function handleApply() {
    if (applied) { onRemove(); setCode(""); return; }
    onApply(code);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") { e.preventDefault(); handleApply(); }
  }

  if (applied) {
    return (
      <div className="rounded-lg border border-success/20 bg-success/10 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-success font-mono tracking-wider">
              {applied.code}
            </p>
            {applied.freeShipping ? (
              <p className="text-xs text-success/80">Free shipping applied</p>
            ) : (
              <p className="text-xs text-success/80">
                Saving ₹{applied.discount.toFixed(0)}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => { onRemove(); setCode(""); }}
          className="shrink-0 p-1 rounded hover:bg-success/20 transition-colors"
          title="Remove coupon"
        >
          <X className="h-3.5 w-3.5 text-success" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); }}
            onKeyDown={handleKeyDown}
            placeholder="COUPON CODE"
            className={cn(
              "pl-8 h-9 text-sm font-mono tracking-wider uppercase",
              error && "border-destructive focus-visible:ring-destructive"
            )}
            disabled={loading}
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-9 px-3 shrink-0"
          onClick={handleApply}
          disabled={loading || !code.trim()}
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Apply"}
        </Button>
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
