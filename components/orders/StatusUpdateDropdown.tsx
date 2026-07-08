"use client";

import { useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import OrderStatusBadge from "./OrderStatusBadge";
import { notify } from "@/components/common/Toast";

const TRANSITIONS: Record<string, string[]> = {
  PENDING:    ["CONFIRMED", "CANCELLED"],
  CONFIRMED:  ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED:    ["DELIVERED"],
};

interface StatusUpdateDropdownProps {
  orderId: string;
  currentStatus: string;
  onUpdated?: (newStatus: string) => void;
}

export default function StatusUpdateDropdown({ orderId, currentStatus, onUpdated }: StatusUpdateDropdownProps) {
  const [loading, setLoading] = useState(false);
  const [trackingInput, setTrackingInput] = useState("");
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);


  const nextStatuses = TRANSITIONS[currentStatus] ?? [];
  if (nextStatuses.length === 0) return <OrderStatusBadge status={currentStatus} />;

  async function applyStatus(status: string) {
    if (status === "SHIPPED" && !trackingInput.trim()) {
      setPendingStatus("SHIPPED");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, trackingNumber: status === "SHIPPED" ? trackingInput.trim() : undefined }),
      });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed");
      notify.success(`Status updated to ${status}`);
      setPendingStatus(null);
      setTrackingInput("");
      onUpdated?.(status);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setLoading(false);
    }
  }

  if (pendingStatus === "SHIPPED") {
    return (
      <div className="flex items-center gap-2">
        <Input
          placeholder="Enter tracking number"
          value={trackingInput}
          onChange={(e) => setTrackingInput(e.target.value)}
          className="h-8 text-xs w-44"
          autoFocus
        />
        <Button
          size="sm"
          className="h-8 text-xs"
          disabled={!trackingInput.trim() || loading}
          onClick={() => void applyStatus("SHIPPED")}
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Confirm"}
        </Button>
        <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setPendingStatus(null)}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1 text-xs" disabled={loading}>
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <OrderStatusBadge status={currentStatus} />}
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {nextStatuses.map((s) => (
          <DropdownMenuItem key={s} onClick={() => void applyStatus(s)}>
            <OrderStatusBadge status={s} className="mr-2" />
            Move to {s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ")}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
