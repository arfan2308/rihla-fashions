"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import StatusUpdateDropdown from "@/components/orders/StatusUpdateDropdown";
import { notify } from "@/components/common/Toast";

interface AdminOrderActionsProps {
  orderId: string;
  currentStatus: string;
  hasPaymentId: boolean;
}

export default function AdminOrderActions({ orderId, currentStatus, hasPaymentId }: AdminOrderActionsProps) {
  const router = useRouter();
  const [refunding, setRefunding] = useState(false);
  const [status, setStatus] = useState(currentStatus);

  const canRefund = hasPaymentId && ["CONFIRMED", "DELIVERED"].includes(status);

  async function handleRefund() {
    if (!confirm("Issue a full refund for this order? This cannot be undone.")) return;
    setRefunding(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, { method: "POST" });
      const data = await res.json() as { success: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Refund failed");
      notify.success("Refund issued successfully");
      router.refresh();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Refund failed");
    } finally {
      setRefunding(false);
    }
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <StatusUpdateDropdown
        orderId={orderId}
        currentStatus={status}
        onUpdated={(s) => { setStatus(s); router.refresh(); }}
      />
      {canRefund && (
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/5"
          disabled={refunding}
          onClick={() => void handleRefund()}
        >
          <RefreshCw className="h-3 w-3" />
          {refunding ? "Processing…" : "Refund"}
        </Button>
      )}
    </div>
  );
}
