import { z } from "zod";
import { isValidSlug } from "@/lib/slug";

const CategoryBaseSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100, "Name must be under 100 characters"),
  slug: z
    .string()
    .max(120)
    .refine(isValidSlug, "Slug must be lowercase alphanumeric with hyphens only")
    .optional(),
  description: z.string().max(500).optional(),
  imageAlt: z.string().max(200, "Alt text must be under 200 characters").optional().or(z.literal("")),
  parentId: z.string().cuid("Invalid parent ID").optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  seoTitle: z.string().max(70, "SEO title must be under 70 characters").optional(),
  metaDescription: z.string().max(160, "Meta description must be under 160 characters").optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
});

export const CreateCategorySchema = CategoryBaseSchema.extend({
  image: z.string().url("Must be a valid image URL").min(1, "Category image is required"),
});

export const UpdateCategorySchema = CategoryBaseSchema.extend({
  image: z.string().url("Must be a valid URL").optional().or(z.literal("")),
}).partial();

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;
