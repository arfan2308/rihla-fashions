"use client";

import { type FormEvent, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import LoadingSpinner from "@/components/common/LoadingSpinner";

export interface AdminFormTab {
  id: string;
  label: string;
  content: ReactNode;
}

interface AdminFormProps {
  tabs: AdminFormTab[];
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  cancelHref?: string;
  className?: string;
  defaultTab?: string;
  error?: string;
  success?: string;
}

export default function AdminForm({
  tabs,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save",
  cancelHref,
  className,
  defaultTab,
  error,
  success,
}: AdminFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className={cn("space-y-6", className)}>
      {error && (
        <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-md border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
          {success}
        </div>
      )}

      {tabs.length === 1 ? (
        <div className="space-y-6">{tabs[0].content}</div>
      ) : (
        <Tabs defaultValue={defaultTab ?? tabs[0]?.id}>
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-0">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary px-4 py-2 text-sm"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="pt-6">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      )}

      <Separator />

      <div className="flex items-center justify-end gap-3">
        {cancelHref && (
          <Button type="button" variant="outline" asChild>
            <a href={cancelHref}>Cancel</a>
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <LoadingSpinner size="sm" className="mr-2" />}
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
