import { z } from "zod";
import { isValidSlug } from "@/lib/slug";

export const VariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().min(2).max(50).optional(),
  attributes: z.record(z.string(), z.string()),
  price: z.coerce.number().min(0).optional().nullable(),
  salePrice: z.coerce.number().min(0).optional().nullable(),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(5),
  isActive: z.boolean().default(true),
});

const ProductBaseSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(255),
  slug: z
    .string()
    .max(255)
    .refine(isValidSlug, "Slug must be lowercase alphanumeric with hyphens only")
    .optional(),
  description: z.string().max(5000).optional(),
  categoryId: z.string().min(1, "Category is required"),
  price: z.coerce.number().positive("Price must be positive"),
  salePrice: z.coerce.number().min(0).optional().nullable(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  seoTitle: z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  variants: z.array(VariantSchema).default([]),
});

export const CreateProductSchema = ProductBaseSchema.refine(
  (data) => !data.salePrice || data.salePrice < data.price,
  { message: "Sale price must be less than regular price", path: ["salePrice"] }
);

export const UpdateProductSchema = ProductBaseSchema.partial().omit({ variants: true }).extend({
  variants: z.array(VariantSchema).optional(),
});

export const BulkStatusSchema = z.object({
  ids: z.array(z.string().cuid()).min(1),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
});

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
export type VariantInput = z.infer<typeof VariantSchema>;
export type BulkStatusInput = z.infer<typeof BulkStatusSchema>;
