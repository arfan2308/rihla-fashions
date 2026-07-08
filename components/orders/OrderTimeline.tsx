import { cn } from "@/lib/utils";
import { Check, Clock, X } from "lucide-react";

const STEPS = [
  { status: "PENDING",    label: "Order Placed" },
  { status: "CONFIRMED",  label: "Confirmed" },
  { status: "PROCESSING", label: "Processing" },
  { status: "SHIPPED",    label: "Shipped" },
  { status: "DELIVERED",  label: "Delivered" },
];

const TERMINAL_FAIL = new Set(["CANCELLED", "PAYMENT_FAILED", "RETURNED"]);

function stepIndex(status: string) {
  return STEPS.findIndex((s) => s.status === status);
}

interface OrderTimelineProps {
  status: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  trackingNumber?: string | null;
}

export default function OrderTimeline({ status, createdAt, updatedAt, trackingNumber }: OrderTimelineProps) {
  if (TERMINAL_FAIL.has(status)) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10">
          <X className="h-4 w-4 text-destructive" />
        </span>
        <div>
          <p className="text-sm font-semibold text-destructive capitalize">{status.replace("_", " ")}</p>
          <p className="text-xs text-muted-foreground">{new Date(updatedAt).toLocaleString("en-IN")}</p>
        </div>
      </div>
    );
  }

  const current = stepIndex(status);

  return (
    <div className="space-y-0">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const future = i > current;
        return (
          <div key={step.status} className="flex gap-3">
            {/* Dot + line */}
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  done  && "border-success bg-success text-success-foreground",
                  active && "border-primary bg-primary text-primary-foreground",
                  future && "border-border bg-background text-muted-foreground"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : <Clock className="h-3 w-3" />}
              </span>
              {i < STEPS.length - 1 && (
                <div className={cn("w-0.5 flex-1 my-1", done ? "bg-success/60" : "bg-border")} style={{ minHeight: 20 }} />
              )}
            </div>

            {/* Label */}
            <div className="pb-4 pt-0.5 min-w-0">
              <p className={cn("text-sm font-medium", future ? "text-muted-foreground" : "text-foreground")}>
                {step.label}
              </p>
              {active && (
                <p className="text-xs text-muted-foreground">
                  {new Date(updatedAt).toLocaleString("en-IN")}
                </p>
              )}
              {step.status === "PENDING" && (
                <p className="text-xs text-muted-foreground">{new Date(createdAt).toLocaleString("en-IN")}</p>
              )}
              {step.status === "SHIPPED" && done && trackingNumber && (
                <p className="text-xs text-muted-foreground">
                  Tracking: <span className="font-mono text-foreground">{trackingNumber}</span>
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
