import { prisma } from "@/lib/prisma";
import type { CreateCouponInput, UpdateCouponInput } from "@/schemas/coupon.schema";

export interface CouponValidationResult {
  valid: true;
  couponId: string;
  code: string;
  type: string;
  discount: number;
  freeShipping: boolean;
}

export interface CouponValidationError {
  valid: false;
  error: string;
}

const GENERIC_INVALID = "Invalid or expired coupon code";

export async function validateCoupon(
  code: string,
  userId: string,
  subtotal: number
): Promise<CouponValidationResult | CouponValidationError> {
  const coupon = await prisma.coupon.findFirst({
    where: { code: code.toUpperCase().trim(), isActive: true },
  });

  if (!coupon) return { valid: false, error: GENERIC_INVALID };

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) return { valid: false, error: GENERIC_INVALID };
  if (coupon.expiresAt && coupon.expiresAt < now) return { valid: false, error: GENERIC_INVALID };

  if (coupon.usageLimit != null && coupon.usageCount >= coupon.usageLimit)
    return { valid: false, error: "Coupon usage limit reached" };

  const alreadyUsed = await prisma.couponUsage.findFirst({
    where: { couponId: coupon.id, userId },
  });
  if (alreadyUsed) return { valid: false, error: "You have already used this coupon" };

  const minOrder = coupon.minOrderAmount ? Number(coupon.minOrderAmount) : null;
  if (minOrder != null && subtotal < minOrder)
    return {
      valid: false,
      error: `Minimum order amount of ₹${minOrder.toFixed(0)} required`,
    };

  let discount = 0;
  let freeShipping = false;

  if (coupon.type === "PERCENTAGE") {
    const pct = Number(coupon.value);
    const cap = coupon.maxDiscount ? Number(coupon.maxDiscount) : Infinity;
    discount = Math.min((subtotal * pct) / 100, cap);
  } else if (coupon.type === "FIXED") {
    discount = Math.min(Number(coupon.value), subtotal);
  } else if (coupon.type === "FREESHIPPING") {
    freeShipping = true;
    discount = 0;
  }

  discount = Math.round(discount * 100) / 100;

  return { valid: true, couponId: coupon.id, code: coupon.code, type: coupon.type, discount, freeShipping };
}

export interface CouponRow {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED" | "FREESHIPPING";
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usageCount: number;
  isActive: boolean;
  startsAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  usagesCount: number;
}

export async function listCoupons(): Promise<CouponRow[]> {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { usages: true } } },
  });
  return coupons.map((c) => ({
    id: c.id,
    code: c.code,
    type: c.type as "PERCENTAGE" | "FIXED" | "FREESHIPPING",
    value: Number(c.value),
    minOrderAmount: c.minOrderAmount != null ? Number(c.minOrderAmount) : null,
    maxDiscount: c.maxDiscount != null ? Number(c.maxDiscount) : null,
    usageLimit: c.usageLimit,
    usageCount: c.usageCount,
    isActive: c.isActive,
    startsAt: c.startsAt,
    expiresAt: c.expiresAt,
    createdAt: c.createdAt,
    usagesCount: c._count.usages,
  }));
}

export async function createCoupon(input: CreateCouponInput) {
  const code = input.code.toUpperCase().trim();
  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) throw new Error(`Coupon code "${code}" already exists`);

  return prisma.coupon.create({
    data: {
      code,
      type: input.type,
      value: input.value,
      minOrderAmount: input.minOrderAmount ?? null,
      maxDiscount: input.maxDiscount ?? null,
      usageLimit: input.usageLimit ?? null,
      isActive: input.isActive ?? true,
      startsAt: input.startsAt && input.startsAt !== "" ? new Date(input.startsAt) : null,
      expiresAt: input.expiresAt && input.expiresAt !== "" ? new Date(input.expiresAt) : null,
    },
  });
}

export async function updateCoupon(id: string, input: UpdateCouponInput) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw new Error("Coupon not found");

  if (input.code) {
    const code = input.code.toUpperCase().trim();
    const conflict = await prisma.coupon.findFirst({ where: { code, NOT: { id } } });
    if (conflict) throw new Error(`Coupon code "${code}" already in use`);
  }

  return prisma.coupon.update({
    where: { id },
    data: {
      ...(input.code && { code: input.code.toUpperCase().trim() }),
      ...(input.type && { type: input.type }),
      ...(input.value != null && { value: input.value }),
      ...("minOrderAmount" in input && { minOrderAmount: input.minOrderAmount ?? null }),
      ...("maxDiscount" in input && { maxDiscount: input.maxDiscount ?? null }),
      ...("usageLimit" in input && { usageLimit: input.usageLimit ?? null }),
      ...(input.isActive != null && { isActive: input.isActive }),
      ...("startsAt" in input && { startsAt: input.startsAt && input.startsAt !== "" ? new Date(input.startsAt) : null }),
      ...("expiresAt" in input && { expiresAt: input.expiresAt && input.expiresAt !== "" ? new Date(input.expiresAt) : null }),
    },
  });
}

export async function deactivateCoupon(id: string) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw new Error("Coupon not found");
  return prisma.coupon.update({ where: { id }, data: { isActive: false } });
}
