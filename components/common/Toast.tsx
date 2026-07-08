"use client";

import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import type { ExternalToast } from "sonner";

export { toast };

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        classNames: {
          toast: "font-sans text-sm",
          success: "border-success/30 bg-success/5 text-foreground",
          error: "border-destructive/30 bg-destructive/5 text-foreground",
          warning: "border-warning/30 bg-warning/5 text-foreground",
          info: "border-info/30 bg-info/5 text-foreground",
        },
      }}
    />
  );
}

export const notify = {
  success: (message: string, opts?: ExternalToast) =>
    toast.success(message, opts),
  error: (message: string, opts?: ExternalToast) =>
    toast.error(message, opts),
  warning: (message: string, opts?: ExternalToast) =>
    toast.warning(message, opts),
  info: (message: string, opts?: ExternalToast) =>
    toast.info(message, opts),
  loading: (message: string, opts?: ExternalToast) =>
    toast.loading(message, opts),
  dismiss: (id?: string | number) => toast.dismiss(id),
  promise: toast.promise,
};
