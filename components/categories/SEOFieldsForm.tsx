"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface SEOValues {
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
}

interface SEOFieldsFormProps {
  values: SEOValues;
  onChange: (field: keyof SEOValues, value: string) => void;
  className?: string;
}

function CharCounter({ value = "", max }: { value?: string; max: number }) {
  const len = value.length;
  return (
    <span className={cn("text-xs", len > max ? "text-destructive font-medium" : "text-muted-foreground")}>
      {len}/{max}
    </span>
  );
}

export default function SEOFieldsForm({ values, onChange, className }: SEOFieldsFormProps) {
  return (
    <div className={cn("space-y-5", className)}>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="seoTitle">SEO Title</Label>
          <CharCounter value={values.seoTitle} max={70} />
        </div>
        <Input
          id="seoTitle"
          value={values.seoTitle ?? ""}
          onChange={(e) => onChange("seoTitle", e.target.value)}
          placeholder="Compelling page title for search engines (≤70 chars)"
          maxLength={80}
        />
        <p className="text-xs text-muted-foreground">Displays in browser tab and Google search results.</p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="metaDescription">Meta Description</Label>
          <CharCounter value={values.metaDescription} max={160} />
        </div>
        <Textarea
          id="metaDescription"
          value={values.metaDescription ?? ""}
          onChange={(e) => onChange("metaDescription", e.target.value)}
          placeholder="Brief description for search result snippets (≤160 chars)"
          rows={3}
          maxLength={180}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="canonicalUrl">Canonical URL</Label>
        <Input
          id="canonicalUrl"
          type="url"
          value={values.canonicalUrl ?? ""}
          onChange={(e) => onChange("canonicalUrl", e.target.value)}
          placeholder="https://rihlafashion.com/category/sarees (leave blank for auto)"
        />
        <p className="text-xs text-muted-foreground">Override the canonical URL. Leave blank to use the default page URL.</p>
      </div>
    </div>
  );
}
