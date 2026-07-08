"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminForm, { type AdminFormTab } from "@/components/admin/AdminForm";
import SEOFieldsForm from "@/components/categories/SEOFieldsForm";
import VariantBuilder from "./VariantBuilder";
import ImageUploader from "./ImageUploader";
import { generateSlug } from "@/lib/slug";
import { notify } from "@/components/common/Toast";
import type { VariantInput } from "@/schemas/product.schema";

interface CategoryOption { id: string; name: string; }
interface UploadedImage { id: string; url: string; alt?: string | null; isPrimary?: boolean; }

interface ProductFormValues {
  name: string; slug: string; description: string;
  categoryId: string; price: string; salePrice: string;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean;
  tags: string;
  seoTitle: string; metaDescription: string; canonicalUrl: string;
}

interface ProductFormProps {
  initialValues?: Partial<ProductFormValues>;
  initialVariants?: VariantInput[];
  initialImages?: UploadedImage[];
  productId?: string;
  categories: CategoryOption[];
  onSuccess?: () => void;
}

const EMPTY: ProductFormValues = {
  name: "", slug: "", description: "", categoryId: "",
  price: "", salePrice: "", status: "DRAFT",
  isFeatured: false, isNewArrival: false, isBestSeller: false,
  tags: "", seoTitle: "", metaDescription: "", canonicalUrl: "",
};

export default function ProductForm({
  initialValues, initialVariants = [], initialImages = [], productId, categories, onSuccess,
}: ProductFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>({ ...EMPTY, ...initialValues });
  const [variants, setVariants] = useState<VariantInput[]>(initialVariants);
  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [slugManual, setSlugManual] = useState(!!initialValues?.slug);

  const isEdit = !!productId;

  function set(field: keyof ProductFormValues, value: string | boolean) {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name" && !slugManual) next.slug = generateSlug(String(value));
      return next;
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const payload = {
      name: values.name, slug: values.slug || undefined, description: values.description || undefined,
      categoryId: values.categoryId, price: parseFloat(values.price),
      salePrice: values.salePrice ? parseFloat(values.salePrice) : null,
      status: values.status, isFeatured: values.isFeatured,
      isNewArrival: values.isNewArrival, isBestSeller: values.isBestSeller,
      tags: values.tags.split(",").map((t) => t.trim()).filter(Boolean),
      seoTitle: values.seoTitle || undefined, metaDescription: values.metaDescription || undefined,
      canonicalUrl: values.canonicalUrl || undefined,
      variants,
    };

    try {
      const url = isEdit ? `/api/admin/products/${productId}` : "/api/admin/products";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json() as { success: boolean; error?: string; data?: { id: string }; details?: { fieldErrors: Record<string, string[]> } };
      if (!res.ok || !data.success) {
        const fieldErrors = data.details?.fieldErrors;
        const firstFieldMsg = fieldErrors
          ? Object.entries(fieldErrors).map(([f, msgs]) => `${f}: ${msgs[0]}`).join(" · ")
          : null;
        setError(firstFieldMsg ?? data.error ?? "Failed to save product");
        return;
      }
      notify.success(isEdit ? "Product updated" : "Product created");
      onSuccess?.();
      if (!isEdit && data.data?.id) {
        router.push(`/admin/products/${data.data.id}/edit`);
      } else {
        router.push("/admin/products");
      }
      router.refresh();
    } catch { setError("Something went wrong. Please try again."); }
    finally { setIsSubmitting(false); }
  }

  const tabs: AdminFormTab[] = [
    {
      id: "details", label: "Details",
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Main Core Configuration Layout Card */}
          <div className="lg:col-span-2 space-y-4 bg-background p-6 rounded-lg border border-border shadow-sm">
            <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-2">Product Information</h3>
            
            <div className="space-y-1.5">
              <Label htmlFor="p-name" className="text-xs font-medium text-foreground">
                Product Name <span className="font-medium text-primary">*</span>
              </Label>
              <Input 
                id="p-name" 
                value={values.name} 
                onChange={(e) => set("name", e.target.value)} 
                placeholder="e.g. Banarasi Silk Saree" 
                className="h-9 text-foreground placeholder:text-muted-foreground/50 font-normal border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
                required 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="p-slug" className="text-xs font-medium text-foreground">URL Slug Handle</Label>
                <Input 
                  id="p-slug" 
                  value={values.slug} 
                  onChange={(e) => { setSlugManual(true); set("slug", e.target.value); }} 
                  placeholder="auto-generated-handle" 
                  className="h-9 text-foreground placeholder:text-muted-foreground/50 font-mono text-xs border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="p-category" className="text-xs font-medium text-foreground">
                  Assign Category <span className="font-medium text-primary">*</span>
                </Label>
                <Select value={values.categoryId} onValueChange={(v) => set("categoryId", v)}>
                  <SelectTrigger id="p-category" className="h-9 text-foreground border-border hover:border-foreground/30 focus:ring-1 focus:ring-primary focus:border-primary bg-background rounded-md text-xs font-medium shadow-sm">
                    <SelectValue placeholder="Select system catalog directory" />
                  </SelectTrigger>
                  <SelectContent className="border-border">
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id} className="text-xs font-medium text-foreground focus:bg-muted">
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-desc" className="text-xs font-medium text-foreground">Rich Narrative Description</Label>
              <Textarea 
                id="p-desc" 
                value={values.description} 
                onChange={(e) => set("description", e.target.value)} 
                rows={5} 
                placeholder="Describe structural threads, luxury patterns, and formatting details. HTML layout scripts are fully supported." 
                className="text-foreground placeholder:text-muted-foreground/50 text-sm border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all rounded-md shadow-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <Label htmlFor="p-price" className="text-xs font-medium text-foreground">
                  Base Price (₹) <span className="font-medium text-primary">*</span>
                </Label>
                <Input 
                  id="p-price" 
                  type="number" 
                  min="0" 
                  step="0.01" 
                  value={values.price} 
                  onChange={(e) => set("price", e.target.value)} 
                  placeholder="0.00" 
                  className="h-9 font-mono text-foreground border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm"
                  required 
                />
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="p-sale" className="text-xs font-medium text-foreground">Markdown Sale Price (₹)</Label>
                <Input 
                  id="p-sale" 
                  type="number" 
                  min="0" 
                  step="0.01" 
                  value={values.salePrice} 
                  onChange={(e) => set("salePrice", e.target.value)} 
                  placeholder="Leave completely empty if unreduced" 
                  className="h-9 font-mono text-foreground border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Contextual Side-Panels for Catalog Flow & Search Indexes */}
          <div className="space-y-5">
            {/* Visibility Settings Panel */}
            <div className="bg-background p-5 rounded-lg border border-border shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-2">Catalog Architecture</h3>
              
              <div className="space-y-1.5">
                <Label htmlFor="p-status" className="text-xs font-medium text-foreground">Workflow Listing Status</Label>
                <Select value={values.status} onValueChange={(v) => set("status", v as "DRAFT" | "ACTIVE" | "ARCHIVED")}>
                  <SelectTrigger id="p-status" className="h-9 text-foreground border-border hover:border-foreground/30 focus:ring-1 focus:ring-primary focus:border-primary bg-background rounded-md text-xs font-medium shadow-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-border">
                    <SelectItem value="DRAFT" className="text-xs font-medium text-foreground focus:bg-muted">Draft (Invisible)</SelectItem>
                    <SelectItem value="ACTIVE" className="text-xs font-medium text-foreground focus:bg-muted">Active (Live in Store)</SelectItem>
                    <SelectItem value="ARCHIVED" className="text-xs font-medium text-foreground focus:bg-muted">Archived (System Record Only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 pt-1">
                <Label htmlFor="p-tags" className="text-xs font-medium text-foreground">Discovery Keywords / Meta Tags</Label>
                <Input 
                  id="p-tags" 
                  value={values.tags} 
                  onChange={(e) => set("tags", e.target.value)} 
                  placeholder="Separate keys using commas (e.g. saree, silk)" 
                  className="h-9 text-foreground placeholder:text-muted-foreground/50 text-xs border-border hover:border-foreground/30 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary rounded-md shadow-sm"
                />
              </div>
            </div>

            {/* Strategic Merchandising Flags Card */}
            <div className="bg-background p-5 rounded-lg border border-border shadow-sm space-y-3.5">
              <h3 className="text-sm font-semibold text-foreground tracking-tight border-b border-border pb-1.5">Marketing badging</h3>
              <div className="divide-y divide-border">
                {(["isFeatured", "isNewArrival", "isBestSeller"] as const).map((flag) => (
                  <div key={flag} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                    <div className="space-y-0.5">
                      <Label htmlFor={`p-${flag}`} className="text-xs font-medium text-foreground capitalize cursor-pointer">
                        {flag.replace("is", "").replace(/([A-Z])/g, " $1").trim()} Badge
                      </Label>
                      <p className="text-[10px] font-medium text-muted-foreground">Enable algorithmic curation placement.</p>
                    </div>
                    <Switch 
                      id={`p-${flag}`} 
                      checked={values[flag]} 
                      onCheckedChange={(v) => set(flag, v)} 
                      className="data-[state=checked]:bg-primary border-border"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "images", label: "Images",
      content: (
        <div className="bg-background p-6 rounded-lg border border-border shadow-sm">
          {isEdit ? (
            <ImageUploader productId={productId!} images={images} onImagesChange={setImages} />
          ) : (
            <div className="text-center py-8 max-w-sm mx-auto">
              <p className="text-sm font-semibold text-foreground mb-1">Asset Manager Locked</p>
              <p className="text-xs font-medium text-muted-foreground">Save this initial product framework registry path first before uploading image collections.</p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "variants", label: "Variants",
      content: (
        <div className="bg-background p-6 rounded-lg border border-border shadow-sm">
          <VariantBuilder productName={values.name} value={variants} onChange={setVariants} />
        </div>
      ),
    },
    {
      id: "seo", label: "SEO",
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
        isSubmitting={isSubmitting}
        submitLabel={isEdit ? "Update Product" : "Create Product"}
        cancelHref="/admin/products" 
        error={error}
      />
    </div>
  );
}