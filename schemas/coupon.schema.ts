import { z } from "zod";

export const CouponTypeEnum = z.enum(["PERCENTAGE", "FIXED", "FREESHIPPING"]);

export const CreateCouponSchema = z
  .object({
    code: z
      .string()
      .min(3, "Code must be at least 3 characters")
      .max(30, "Code must be at most 30 characters")
      .regex(/^[A-Z0-9]+$/i, "Only letters and digits are allowed"),
    type: CouponTypeEnum,
    value: z.coerce.number().positive("Value must be positive"),
    minOrderAmount: z.coerce.number().min(0).optional().nullable(),
    maxDiscount: z.coerce.number().positive("Max discount must be positive").optional().nullable(),
    usageLimit: z.coerce.number().int().positive("Usage limit must be a positive integer").optional().nullable(),
    isActive: z.boolean().default(true),
    startsAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
    expiresAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
  })
  .refine(
    (d) => d.type !== "PERCENTAGE" || d.maxDiscount != null,
    { message: "Max discount cap is required for PERCENTAGE coupons", path: ["maxDiscount"] }
  )
  .refine(
    (d) => {
      if (!d.startsAt || !d.expiresAt || d.startsAt === "" || d.expiresAt === "") return true;
      return new Date(d.expiresAt) > new Date(d.startsAt);
    },
    { message: "Expiry date must be after start date", path: ["expiresAt"] }
  );

export const UpdateCouponSchema = z
  .object({
    code: z
      .string()
      .min(3)
      .max(30)
      .regex(/^[A-Z0-9]+$/i)
      .optional(),
    type: CouponTypeEnum.optional(),
    value: z.coerce.number().positive().optional(),
    minOrderAmount: z.coerce.number().min(0).optional().nullable(),
    maxDiscount: z.coerce.number().positive().optional().nullable(),
    usageLimit: z.coerce.number().int().positive().optional().nullable(),
    isActive: z.boolean().optional(),
    startsAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
    expiresAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal("")),
  });

export const ValidateCouponSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  subtotal: z.coerce.number().min(0),
});

export type CreateCouponInput = z.infer<typeof CreateCouponSchema>;
export type UpdateCouponInput = z.infer<typeof UpdateCouponSchema>;
export type ValidateCouponInput = z.infer<typeof ValidateCouponSchema>;
