"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import RichTextEditor from "./RichTextEditor";
import { notify } from "@/components/common/Toast";

interface CmsPageFormData {
  id?: string;
  title: string;
  slug: string;
  content: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  isPublished: boolean;
}

interface CMSPageFormProps {
  initial?: Partial<CmsPageFormData>;
  onSaved?: (page: CmsPageFormData) => void;
  onCancel?: () => void;
}

const empty: CmsPageFormData = {
  title: "", slug: "", content: "", seoTitle: "", metaDescription: "", canonicalUrl: "", isPublished: false,
};

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function CMSPageForm({ initial = {}, onSaved, onCancel }: CMSPageFormProps) {
  const [form, setForm] = useState<CmsPageFormData>({ ...empty, ...initial });
  const [slugManual, setSlugManual] = useState(!!initial.slug);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: keyof CmsPageFormData, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => { const n = { ...e }; delete n[field]; return n; });
  }

  function handleTitleChange(v: string) {
    set("title", v);
    if (!slugManual) set("slug", toSlug(v));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = form.id ? `/api/admin/cms/${form.id}` : "/api/admin/cms";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          content: form.content,
          seoTitle: form.seoTitle || undefined,
          metaDescription: form.metaDescription || undefined,
          canonicalUrl: form.canonicalUrl || undefined,
          isPublished: form.isPublished,
        }),
      });
      const data = await res.json() as { success: boolean; error?: string; issues?: { fieldErrors: Record<string, string[]> }; data?: CmsPageFormData };
      if (!res.ok || !data.success) {
        if (data.issues?.fieldErrors) {
          const e: Record<string, string> = {};
          for (const [k, v] of Object.entries(data.issues.fieldErrors)) e[k] = v[0] ?? "";
          setErrors(e);
        }
        throw new Error(data.error ?? "Save failed");
      }
      notify.success(form.id ? "Page updated" : "Page created");
      onSaved?.(data.data ?? form);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      {/* Content */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Content</h3>

        <div className="space-y-1.5">
          <Label>Title <span className="text-destructive">*</span></Label>
          <Input value={form.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="e.g. About Us" />
          {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Slug <span className="text-destructive">*</span></Label>
          <Input
            value={form.slug}
            onChange={(e) => { setSlugManual(true); set("slug", e.target.value); }}
            placeholder="e.g. about-us"
          />
          {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Body <span className="text-destructive">*</span></Label>
          <RichTextEditor value={form.content} onChange={(v) => set("content", v)} />
          {errors.content && <p className="text-xs text-destructive">{errors.content}</p>}
        </div>
      </div>

      {/* SEO */}
      <div className="space-y-4 rounded-xl border border-border p-4">
        <h3 className="text-sm font-semibold text-foreground">SEO</h3>

        <div className="space-y-1.5">
          <Label>SEO Title <span className="text-xs text-muted-foreground">(max 70 chars)</span></Label>
          <Input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} maxLength={70} placeholder="Defaults to page title" />
          <p className="text-xs text-muted-foreground">{form.seoTitle.length}/70</p>
        </div>

        <div className="space-y-1.5">
          <Label>Meta Description <span className="text-xs text-muted-foreground">(max 160 chars)</span></Label>
          <Input value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} maxLength={160} placeholder="Brief page description for search engines" />
          <p className="text-xs text-muted-foreground">{form.metaDescription.length}/160</p>
        </div>

        <div className="space-y-1.5">
          <Label>Canonical URL <span className="text-xs text-muted-foreground">(optional)</span></Label>
          <Input value={form.canonicalUrl} onChange={(e) => set("canonicalUrl", e.target.value)} placeholder="https://rihlafashion.com/about" />
          {errors.canonicalUrl && <p className="text-xs text-destructive">{errors.canonicalUrl}</p>}
        </div>
      </div>

      {/* Publish */}
      <div className="flex items-center gap-3">
        <Switch
          id="isPublished"
          checked={form.isPublished}
          onCheckedChange={(v) => set("isPublished", v)}
        />
        <Label htmlFor="isPublished" className="cursor-pointer">
          {form.isPublished ? "Published" : "Draft"}
        </Label>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : form.id ? "Save Changes" : "Create Page"}
        </Button>
      </div>
    </form>
  );
}
