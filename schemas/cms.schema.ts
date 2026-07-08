import { z } from "zod";

export const cmsPageSchema = z.object({
  title:           z.string().min(2).max(200),
  slug:            z.string().min(2).max(100).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens"),
  content:         z.string().min(1),
  seoTitle:        z.string().max(70).optional(),
  metaDescription: z.string().max(160).optional(),
  canonicalUrl:    z.string().url().optional().or(z.literal("")),
  isPublished:     z.boolean().default(false),
});

export const cmsPageUpdateSchema = cmsPageSchema.partial();

export const contactSchema = z.object({
  name:    z.string().min(2).max(100),
  email:   z.string().email(),
  phone:   z.string().max(20).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(10).max(2000),
});

export type CmsPageInput = z.infer<typeof cmsPageSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
