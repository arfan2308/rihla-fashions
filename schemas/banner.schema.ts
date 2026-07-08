import { z } from "zod";

export const bannerSchema = z.object({
  title: z.string().max(200).optional().nullable(),
  subtitle: z.string().max(500).optional().nullable(),
  badge: z.string().max(100).optional().nullable(),
  ctaText: z.string().max(100).optional().nullable(),
  linkUrl: z.string().url("Must be a valid URL").optional().nullable().or(z.literal("")),
  imageUrl: z.string().min(1, "Desktop image is required"),
  mobileImageUrl: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
  type: z.enum(["HERO", "PROMO", "CATEGORY"]).default("HERO"),
  startsAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
  expiresAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
});

export const updateBannerSchema = bannerSchema.partial();

export const reorderBannerSchema = z.object({
  items: z.array(z.object({ id: z.string(), sortOrder: z.number().int().min(0) })).min(1),
});

export type BannerInput = z.infer<typeof bannerSchema>;
export type UpdateBannerInput = z.infer<typeof updateBannerSchema>;
export type ReorderBannerInput = z.infer<typeof reorderBannerSchema>;
