import { z } from "zod";

export const CreateOrderSchema = z.object({
  addressId: z.string().min(1, "Address is required"),
  couponCode: z.string().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
