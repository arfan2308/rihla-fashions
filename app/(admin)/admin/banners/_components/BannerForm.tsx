"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BannerFormData {
  title: string;
  subtitle: string;
  badge: string;
  ctaText: string;
  linkUrl: string;
  imageUrl: string;
  mobileImageUrl: string;
  isActive: boolean;
  sortOrder: number;
  type: string;
  startsAt: string;
  expiresAt: string;
}

interface BannerFormProps {
  initialData?: Partial<BannerFormData> & { id?: string };
  mode: "create" | "edit";
}

const EMPTY: BannerFormData = {
  title: "",
  subtitle: "",
  badge: "",
  ctaText: "",
  linkUrl: "",
  imageUrl: "",
  mobileImageUrl: "",
  isActive: true,
  sortOrder: 0,
  type: "HERO",
  startsAt: "",
  expiresAt: "",
};

export default function BannerForm({ initialData, mode }: BannerFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<BannerFormData>({ ...EMPTY, ...(initialData ?? {}) });
  const [saving, setSaving] = useState(false);
  const [uploadingDesk, setUploadingDesk] = useState(false);
  const [uploadingMob, setUploadingMob] = useState(false);
  const [error, setError] = useState("");

  function set(key: keyof BannerFormData, val: BannerFormData[typeof key]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function uploadImage(file: File, target: "desktop" | "mobile") {
    const setUploading = target === "desktop" ? setUploadingDesk : setUploadingMob;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/banners/upload", { method: "POST", body: fd });
      const json = await res.json() as { success: boolean; data?: { url: string }; error?: string };
      if (!json.success || !json.data) throw new Error(json.error ?? "Upload failed");
      set(target === "desktop" ? "imageUrl" : "mobileImageUrl", json.data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.imageUrl) { setError("Desktop image is required"); return; }
    setError("");
    setSaving(true);
    try {
      const payload = {
        ...form,
        linkUrl: form.linkUrl || null,
        mobileImageUrl: form.mobileImageUrl || null,
        title: form.title || null,
        subtitle: form.subtitle || null,
        badge: form.badge || null,
        ctaText: form.ctaText || null,
        startsAt: form.startsAt || null,
        expiresAt: form.expiresAt || null,
      };

      const url = mode === "create" ? "/api/admin/banners" : `/api/admin/banners/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json() as { success: boolean; error?: string };

      if (!json.success) throw new Error(json.error ?? "Save failed");
      router.push("/admin/banners");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>
      )}

      {/* Image Uploads */}
      <section className="space-y-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground border-b pb-2">Images</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ImageUploadField
            label="Desktop Banner (1920×800)"
            value={form.imageUrl}
            onClear={() => set("imageUrl", "")}
            onSelect={(f) => uploadImage(f, "desktop")}
            uploading={uploadingDesk}
            required
          />
          <ImageUploadField
            label="Mobile Banner (1080×1350)"
            value={form.mobileImageUrl}
            onClear={() => set("mobileImageUrl", "")}
            onSelect={(f) => uploadImage(f, "mobile")}
            uploading={uploadingMob}
          />
        </div>
      </section>

      {/* Content */}
      <section className="space-y-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground border-b pb-2">Content</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Title" id="title" value={form.title} onChange={(v) => set("title", v)} placeholder="e.g. Summer Collection 2025" />
          <Field label="Badge (editorial label)" id="badge" value={form.badge} onChange={(v) => set("badge", v)} placeholder="e.g. NEW ARRIVALS" />
          <div className="md:col-span-2">
            <Field label="Subtitle" id="subtitle" value={form.subtitle} onChange={(v) => set("subtitle", v)} placeholder="Short supporting text below title" />
          </div>
          <Field label="CTA Button Text" id="ctaText" value={form.ctaText} onChange={(v) => set("ctaText", v)} placeholder="e.g. Shop Collection" />
          <Field label="CTA URL" id="linkUrl" value={form.linkUrl} onChange={(v) => set("linkUrl", v)} placeholder="https://..." type="url" />
        </div>
      </section>

      {/* Settings */}
      <section className="space-y-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground border-b pb-2">Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="type">Banner Type</Label>
            <select
              id="type"
              value={form.type}
              onChange={(e) => set("type", e.target.value)}
              className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="HERO">Hero</option>
              <option value="PROMO">Promo</option>
              <option value="CATEGORY">Category</option>
            </select>
          </div>
          <div>
            <Label htmlFor="sortOrder">Display Order</Label>
            <Input
              id="sortOrder"
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => set("sortOrder", parseInt(e.target.value) || 0)}
              className="mt-1"
            />
          </div>
          <div className="flex flex-col justify-end pb-0.5">
            <label className="flex items-center gap-2.5 cursor-pointer mt-5">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span className="text-sm font-medium">Active (visible on site)</span>
            </label>
          </div>
        </div>

        {/* Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startsAt">Start Date (optional)</Label>
            <Input
              id="startsAt"
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => set("startsAt", e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="expiresAt">End Date (optional)</Label>
            <Input
              id="expiresAt"
              type="datetime-local"
              value={form.expiresAt}
              onChange={(e) => set("expiresAt", e.target.value)}
              className="mt-1"
            />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving || uploadingDesk || uploadingMob}>
          {saving ? <><Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Saving…</> : mode === "create" ? "Create Banner" : "Save Changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}

function Field({ label, id, value, onChange, placeholder, type = "text", required }: {
  label: string; id: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}{required && <span className="text-destructive ml-1">*</span>}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1" required={required} />
    </div>
  );
}

function ImageUploadField({ label, value, onClear, onSelect, uploading, required }: {
  label: string; value: string; onClear: () => void;
  onSelect: (f: File) => void; uploading: boolean; required?: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}{required && <span className="text-destructive ml-1">*</span>}</Label>
      {value ? (
        <div className="relative rounded-lg overflow-hidden border border-border group aspect-video bg-muted">
          <Image src={value} alt="Banner preview" fill className="object-cover" sizes="400px" />
          <button
            type="button"
            onClick={onClear}
            className="absolute top-2 right-2 h-7 w-7 bg-background/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity border border-border"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <label className={`flex flex-col items-center justify-center aspect-video rounded-lg border-2 border-dashed cursor-pointer transition-colors ${uploading ? "border-primary/50 bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/30"}`}>
          {uploading ? (
            <><Loader2 className="h-6 w-6 animate-spin text-primary mb-2" /><span className="text-xs text-muted-foreground">Uploading…</span></>
          ) : (
            <><Upload className="h-6 w-6 text-muted-foreground mb-2" /><span className="text-xs font-medium text-muted-foreground">Click to upload</span><span className="text-xs text-muted-foreground mt-0.5">JPG, PNG, WebP · max 5 MB</span></>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onSelect(f); }} disabled={uploading} />
        </label>
      )}
    </div>
  );
}
