"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AdminForm, { type AdminFormTab } from "@/components/admin/AdminForm";
import SEOFieldsForm from "./SEOFieldsForm";
import { generateSlug } from "@/lib/slug";
import { notify } from "@/components/common/Toast";

interface ParentOption {
  id: string;
  name: string;
  slug: string;
}

interface CategoryFormValues {
  name: string;
  slug: string;
  description: string;
  image: string;
  imageAlt: string;
  parentId: string;
  sortOrder: string;
  isActive: boolean;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
}

interface CategoryFormProps {
  initialValues?: Partial<CategoryFormValues>;
  categoryId?: string;
  parents: ParentOption[];
  onSuccess?: () => void;
}

const EMPTY: CategoryFormValues = {
  name: "",
  slug: "",
  description: "",
  image: "",
  imageAlt: "",
  parentId: "",
  sortOrder: "0",
  isActive: true,
  seoTitle: "",
  metaDescription: "",
  canonicalUrl: "",
};

export default function CategoryForm({
  initialValues,
  categoryId,
  parents,
  onSuccess,
}: CategoryFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<CategoryFormValues>({ ...EMPTY, ...initialValues });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [slugManual, setSlugManual] = useState(!!initialValues?.slug);

  const isEdit = !!categoryId;

  function set(field: keyof CategoryFormValues, value: string | boolean) {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name" && !slugManual) {
        next.slug = generateSlug(String(value));
      }
      return next;
    });
  }

  async function uploadImage(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/categories/upload", { method: "POST", body: fd });
      const json = await res.json() as { success: boolean; data?: { url: string }; error?: string };
      if (!json.success || !json.data) throw new Error(json.error ?? "Upload failed");
      set("image", json.data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!values.image) { setError("Category image is required. Please upload an image."); return; }
    setIsSubmitting(true);
    setError("");

    const payload = {
      name: values.name,
      slug: values.slug || undefined,
      description: values.description || undefined,
      image: values.image || undefined,
      imageAlt: values.imageAlt || undefined,
      parentId: values.parentId || null,
      sortOrder: parseInt(values.sortOrder) || 0,
      isActive: values.isActive,
      seoTitle: values.seoTitle || undefined,
      metaDescription: values.metaDescription || undefined,
      canonicalUrl: values.canonicalUrl || undefined,
    };

    try {
      const url = isEdit
        ? `/api/admin/categories/${categoryId}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { success: boolean; error?: string };

      if (!res.ok || !data.success) {
        setError(data.error ?? "Failed to save category");
        return;
      }

      notify.success(isEdit ? "Category updated" : "Category created");
      onSuccess?.();
      router.push("/admin/categories");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const tabs: AdminFormTab[] = [
    {
      id: "general",
      label: "General",
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Main Primary Configuration Details */}
          <div className="lg:col-span-2 space-y-5 bg-background p-6 rounded-lg border border-border shadow-sm">
            <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-2">Category Details</h3>
            
            <div className="space-y-1.5">
              <Label htmlFor="cat-name" className="text-xs font-medium text-foreground">
                Name <span className="font-medium text-primary">*</span>
              </Label>
              <Input
                id="cat-name"
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Silk Sarees"
                className="h-9 text-foreground placeholder:text-muted-foreground/50 font-normal border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-slug" className="text-xs font-medium text-foreground">Slug / URL Handle</Label>
              <Input
                id="cat-slug"
                value={values.slug}
                onChange={(e) => { setSlugManual(true); set("slug", e.target.value); }}
                placeholder="auto-generated-from-name"
                className="h-9 text-foreground placeholder:text-muted-foreground/50 font-mono text-xs border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
              />
              <p className="text-[11px] font-medium text-muted-foreground">Unique URL path identifier. Leave completely blank to auto-generate.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc" className="text-xs font-medium text-foreground">Description</Label>
              <Textarea
                id="cat-desc"
                value={values.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Provide a distinct summary overview of this collection layout for shoppers..."
                rows={4}
                className="text-foreground placeholder:text-muted-foreground/50 text-sm border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm resize-none"
              />
            </div>
          </div>

          {/* Lateral Quick-Action Info Configuration Panels */}
          <div className="space-y-5">
            {/* Contextual Status & Discovery Setup */}
            <div className="bg-background p-5 rounded-lg border border-border shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-2">Publish Status</h3>
              
              <div className="flex items-center justify-between bg-soft p-2.5 rounded-md border border-border">
                <div className="space-y-0.5">
                  <Label htmlFor="cat-active" className="text-xs font-medium text-foreground cursor-pointer">Storefront Visibility</Label>
                  <p className="text-[11px] font-medium text-muted-foreground">Live or hidden on catalogs.</p>
                </div>
                <Switch
                  id="cat-active"
                  checked={values.isActive}
                  onCheckedChange={(v) => set("isActive", v)}
                  className="data-[state=checked]:bg-primary border-border"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label htmlFor="cat-sort" className="text-xs font-medium text-foreground">Sort Priority</Label>
                  <Input
                    id="cat-sort"
                    type="number"
                    min="0"
                    value={values.sortOrder}
                    onChange={(e) => set("sortOrder", e.target.value)}
                    className="h-9 text-foreground border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md text-xs font-medium shadow-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cat-parent" className="text-xs font-medium text-foreground">Parent Tree</Label>
                  <Select
                    value={values.parentId || "none"}
                    onValueChange={(v) => set("parentId", v === "none" ? "" : v)}
                  >
                    <SelectTrigger id="cat-parent" className="h-9 text-foreground border-border hover:border-foreground/30 focus:ring-1 focus:ring-primary focus:border-primary bg-background rounded-md text-xs font-medium shadow-sm">
                      <SelectValue placeholder="Top-level (Root)" />
                    </SelectTrigger>
                    <SelectContent className="border-border">
                      <SelectItem value="none" className="text-xs font-medium text-foreground focus:bg-muted">Top-level (Root)</SelectItem>
                      {parents
                        .filter((p) => p.id !== categoryId)
                        .map((p) => (
                          <SelectItem key={p.id} value={p.id} className="text-xs font-medium text-foreground focus:bg-muted">{p.name}</SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Structured Asset Management Panel */}
            <div className="bg-background p-5 rounded-lg border border-border shadow-sm space-y-3">
              <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-2">Category Imagery</h3>
              <Label className="text-xs font-medium text-foreground block">
                Display Asset <span className="font-medium text-primary">*</span>
              </Label>
              
              {values.image ? (
                <div className="space-y-2.5">
                  <div className="relative rounded-md overflow-hidden border border-border bg-muted aspect-[4/3] w-full shadow-inner">
                    <Image src={values.image} alt={values.imageAlt || values.name || "Category Image"} fill className="object-cover" sizes="300px" priority />
                  </div>
                  <div className="flex gap-2">
                    <label className="flex-1 px-3 py-1.5 border border-border hover:border-foreground/30 rounded-md text-center text-xs font-medium text-muted-foreground bg-background hover:bg-soft active:bg-muted cursor-pointer transition-colors shadow-sm">
                      Replace Image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f); }}
                        disabled={uploading}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => set("image", "")}
                      className="px-2.5 py-1.5 border border-destructive/30 hover:border-destructive/40 bg-background hover:bg-destructive/10 active:bg-destructive/20 text-destructive rounded-md transition-colors shadow-sm"
                      aria-label="Remove image"
                    >
                      <X className="h-4 w-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className={`flex flex-col items-center justify-center aspect-[4/3] w-full rounded-md border-2 border-dashed text-center p-4 cursor-pointer transition-all ${
                  uploading 
                    ? "border-primary bg-primary/5" 
                    : "border-border bg-soft/50 hover:bg-soft hover:border-foreground/30"
                }`}>
                  {uploading ? (
                    <div className="flex flex-col items-center">
                      <Loader2 className="h-6 w-6 animate-spin text-primary mb-2" />
                      <span className="text-xs font-medium text-foreground">Uploading file...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Upload className="h-6 w-6 text-muted-foreground mb-2 stroke-[2]" />
                      <span className="text-xs font-medium text-foreground">Click to upload media</span>
                      <span className="text-[10px] font-medium text-muted-foreground mt-1">Supports JPG, PNG, WebP up to 5MB</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadImage(f); }}
                    disabled={uploading}
                  />
                </label>
              )}

              <div className="space-y-1.5 pt-2 border-t border-border">
                <Label htmlFor="cat-image-alt" className="text-xs font-medium text-foreground">Alternative Accessibility Text</Label>
                <Input
                  id="cat-image-alt"
                  value={values.imageAlt}
                  onChange={(e) => set("imageAlt", e.target.value)}
                  placeholder="Describe graphic details for assistive readers"
                  className="h-8 text-foreground placeholder:text-muted-foreground/50 text-xs border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "seo",
      label: "SEO",
      content: (
        <div className="bg-background p-6 rounded-lg border border-border shadow-sm">
          <SEOFieldsForm
            values={{ seoTitle: values.seoTitle, metaDescription: values.metaDescription, canonicalUrl: values.canonicalUrl }}
            onChange={(field, value) => set(field, value)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <AdminForm
        tabs={tabs}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting || uploading}
        submitLabel={isEdit ? "Save changes" : "Create category"}
        cancelHref="/admin/categories"
        error={error}
      />
    </div>
  );
}