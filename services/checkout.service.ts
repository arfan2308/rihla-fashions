import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { getAddress } from "@/services/address.service";
import { getCart } from "@/services/cart.service";
import { validateCoupon } from "@/services/coupon.service";
import { clearCart } from "@/services/cart.service";
import { sendOrderConfirmationEmail } from "@/emails/OrderConfirmationEmail";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_CHARGE = 99;
const RESERVATION_MINUTES = 30;

/**
 * PAYMENT CAPTURE SETTINGS (IMPORTANT FOR PRODUCTION)
 * 
 * Per Razorpay documentation:
 * - After payment is authorized, you must capture it to settle the amount to your bank account
 * - Payments that are not captured are auto-refunded after a fixed time
 * - You should deliver products ONLY after payment is captured
 * 
 * This integration uses the Orders API, so you can enable auto-capture:
 * 1. Log in to Razorpay Dashboard
 * 2. Navigate to Account & Settings → Payment Capture
 * 3. Enable "Auto-capture all payments" to automatically capture authorized payments
 * 
 * Alternatively, payments can be captured manually via Dashboard or Payment Capture API
 * 
 * Reference: https://razorpay.com/docs/build/llm-docs/payments/payments/capture-settings.md
 */

function effectiveItemPrice(item: {
  product: { price: unknown; salePrice: unknown };
  variant: { price: unknown; salePrice: unknown } | null;
}): number {
  const variantPrice = item.variant?.price != null ? Number(item.variant.price) : null;
  const productPrice = Number(item.product.price);
  const variantSale = item.variant?.salePrice != null ? Number(item.variant.salePrice) : null;
  const productSale = item.product.salePrice != null ? Number(item.product.salePrice) : null;
  const base = variantPrice ?? productPrice;
  const sale = variantSale ?? productSale;
  return sale != null ? sale : base;
}

export interface InitiateCheckoutResult {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  sessionId: string;
}

export async function initiateCheckout(
  userId: string,
  addressId: string,
  couponCode?: string | null
): Promise<InitiateCheckoutResult> {
  try {
    console.log('[checkout] initiateCheckout START');
    const cart = await getCart(userId);
    console.log('[checkout] Cart retrieved successfully');
    if (!cart || cart.items.length === 0)
      throw Object.assign(new Error("Your cart is empty"), { code: "EMPTY_CART" });

  const address = await getAddress(userId, addressId);
  console.log('[checkout] Address retrieved successfully');

  let subtotal = 0;
  for (const item of cart.items) {
    subtotal += effectiveItemPrice(item) * item.quantity;
  }
  subtotal = Math.round(subtotal * 100) / 100;

  let couponId: string | null = null;
  let resolvedCouponCode: string | undefined;
  let discount = 0;
  let freeShipping = false;

  if (couponCode) {
    const validation = await validateCoupon(couponCode, userId, subtotal);
    if (!validation.valid)
      throw Object.assign(new Error(validation.error), { code: "INVALID_COUPON" });
    couponId = validation.couponId;
    resolvedCouponCode = validation.code;
    discount = validation.discount;
    freeShipping = validation.freeShipping;
  }

  const shippingCharge = freeShipping || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE;
  const total = Math.max(0, Math.round((subtotal - discount + shippingCharge) * 100) / 100);

  const addressSnapshot = {
    name: address.name,
    phone: address.phone,
    line1: address.line1,
    line2: address.line2 ?? null,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    country: address.country,
    label: address.label ?? null,
  };

  const reservedUntil = new Date(Date.now() + RESERVATION_MINUTES * 60_000);

  const cartSnapshot = cart.items.map((item) => {
    const price = effectiveItemPrice(item);
    return {
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      price,
      total: Math.round(price * item.quantity * 100) / 100,
    };
  });

  await prisma.$transaction(async (tx) => {
    for (const item of cart.items) {
      await tx.$queryRaw`SELECT id FROM product_variants WHERE id = ${item.variantId} FOR UPDATE`;

      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: {
          stockQuantity: true,
          reservedQuantity: true,
          isActive: true,
          product: { select: { name: true } },
        },
      });

      if (!variant || !variant.isActive)
        throw Object.assign(new Error("A product variant is no longer available"), { code: "VARIANT_UNAVAILABLE" });

      const available = variant.stockQuantity - variant.reservedQuantity;
      if (available < item.quantity)
        throw Object.assign(
          new Error(`Not enough stock for ${(variant.product as { name: string }).name}`),
          { code: "INSUFFICIENT_STOCK" }
        );
    }

    for (const item of cart.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { reservedQuantity: { increment: item.quantity }, reservedUntil },
      });
    }
  }, { timeout: 15_000 });
  console.log('[checkout] Stock reservation transaction completed');

  const amountPaise = Math.round(total * 100);
  console.log('[checkout] amountPaise:', amountPaise);

  console.log('[checkout] Creating Razorpay order...');
  const rzp = getRazorpay();
  const rzpOrder = await rzp.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: `sess_${Date.now()}`,
    notes: { userId },
  });
  const rzpOrderId = rzpOrder.id;
  console.log('[checkout] Razorpay order created:', rzpOrderId);

  const expiresAt = new Date(Date.now() + RESERVATION_MINUTES * 60_000);
  console.log('[checkout] Creating checkout session...');

  const session = await prisma.checkoutSession.create({
    data: {
      userId,
      razorpayOrderId: rzpOrderId,
      cartSnapshot,
      addressSnapshot,
      couponId,
      couponCode: resolvedCouponCode ?? null,
      subtotal,
      discount,
      shippingCharge,
      total,
      expiresAt,
    },
  });

  console.log('[checkout] Checkout session created:', session.id);

  return {
    razorpayOrderId: rzpOrderId,
    amount: amountPaise,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID ?? "",
    sessionId: session.id,
  };
  } catch (error) {
    console.error('[checkout] ERROR in initiateCheckout:', error);
    console.error('[checkout] ERROR STACK:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('[checkout] ERROR DETAILS:', JSON.stringify(error, null, 2));
    throw error;
  }
}

export interface ConfirmCheckoutResult {
  orderId: string;
  orderNumber: string;
  alreadyProcessed: boolean;
}

export function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): boolean {
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const secret = process.env.RAZORPAY_KEY_SECRET ?? "";
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const expectedBuf = Buffer.from(expected);
  const sigBuf = Buffer.from(signature);
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

export async function verifyAndConfirmCheckout(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  userId: string
): Promise<ConfirmCheckoutResult> {
  const sigValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!sigValid)
    throw Object.assign(new Error("Invalid payment signature"), { code: "INVALID_SIGNATURE" });

  const existingOrder = await prisma.order.findFirst({
    where: { razorpayOrderId },
    select: { id: true, orderNumber: true },
  });
  if (existingOrder) {
    return { orderId: existingOrder.id, orderNumber: existingOrder.orderNumber, alreadyProcessed: true };
  }

  const session = await prisma.checkoutSession.findUnique({
    where: { razorpayOrderId },
  });
  if (!session)
    throw Object.assign(new Error("Checkout session not found"), { code: "SESSION_NOT_FOUND" });
  if (session.userId !== userId)
    throw Object.assign(new Error("Unauthorized"), { code: "FORBIDDEN" });
  if (session.expiresAt < new Date())
    throw Object.assign(new Error("Checkout session expired"), { code: "SESSION_EXPIRED" });

  const cartSnapshot = session.cartSnapshot as Array<{
    productId: string;
    variantId: string;
    quantity: number;
    price: number;
    total: number;
  }>;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      const todayCount = await tx.order.count({
        where: { createdAt: { gte: todayStart, lt: todayEnd } },
      });
      const ymd = `${todayStart.getFullYear()}${String(todayStart.getMonth() + 1).padStart(2, "0")}${String(todayStart.getDate()).padStart(2, "0")}`;
      const seq = String(todayCount + 1).padStart(4, "0");
      const orderNumber = `ETH-${ymd}-${seq}`;

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session.userId,
          status: "CONFIRMED",
          addressSnapshot: session.addressSnapshot as object,
          subtotal: session.subtotal,
          discount: session.discount,
          shippingCharge: session.shippingCharge,
          total: session.total,
          couponId: session.couponId,
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature,
          items: {
            create: cartSnapshot.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              price: item.price,
              total: item.total,
            })),
          },
        },
      });

      for (const item of cartSnapshot) {
        const updated = await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stockQuantity: { decrement: item.quantity },
            reservedQuantity: { decrement: item.quantity },
            reservedUntil: null,
          },
          select: { stockQuantity: true },
        });
        if (updated.stockQuantity <= 0) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQuantity: 0, isActive: false },
          });
        }
      }

      if (session.couponId) {
        const alreadyUsed = await tx.couponUsage.findFirst({
          where: { couponId: session.couponId, userId: session.userId },
        });
        if (!alreadyUsed) {
          await tx.couponUsage.create({
            data: {
              couponId: session.couponId,
              userId: session.userId,
              orderId: created.id,
            },
          });
          await tx.coupon.update({
            where: { id: session.couponId },
            data: { usageCount: { increment: 1 } },
          });
        }
      }

      await tx.auditLog.create({
        data: {
          action: "PAYMENT_CONFIRMED",
          entityType: "Order",
          entityId: created.id,
          changes: { razorpayOrderId, razorpayPaymentId, orderNumber },
        },
      });

      await tx.checkoutSession.delete({ where: { id: session.id } });

      return created;
    }, { timeout: 15_000 });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      const existing = await prisma.order.findFirst({
        where: { razorpayOrderId },
        select: { id: true, orderNumber: true },
      });
      if (existing) {
        return { orderId: existing.id, orderNumber: existing.orderNumber, alreadyProcessed: true };
      }
    }
    throw err;
  }

  await clearCart(session.userId).catch(() => null);
  await sendOrderConfirmationEmail(order.id).catch((err) => {
    console.error("Confirmation email failed:", err);
  });

  return { orderId: order.id, orderNumber: order.orderNumber, alreadyProcessed: false };
}

// ─── Race condition helper ────────────────────────────────────────────────────

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: string }).code === "P2002"
  );
}

export async function confirmFromWebhook(
  razorpayOrderId: string,
  razorpayPaymentId: string
): Promise<ConfirmCheckoutResult> {
  const existingOrder = await prisma.order.findFirst({
    where: { razorpayOrderId },
    select: { id: true, orderNumber: true },
  });
  if (existingOrder) {
    return { orderId: existingOrder.id, orderNumber: existingOrder.orderNumber, alreadyProcessed: true };
  }

  const session = await prisma.checkoutSession.findUnique({ where: { razorpayOrderId } });
  if (!session)
    throw Object.assign(new Error("Checkout session not found"), { code: "SESSION_NOT_FOUND" });

  const cartSnapshot = session.cartSnapshot as Array<{
    productId: string; variantId: string; quantity: number; price: number; total: number;
  }>;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  let order;
  try {
    order = await prisma.$transaction(async (tx) => {
      const todayCount = await tx.order.count({ where: { createdAt: { gte: todayStart, lt: todayEnd } } });
      const ymd = `${todayStart.getFullYear()}${String(todayStart.getMonth() + 1).padStart(2, "0")}${String(todayStart.getDate()).padStart(2, "0")}`;
      const seq = String(todayCount + 1).padStart(4, "0");
      const orderNumber = `ETH-${ymd}-${seq}`;

      const created = await tx.order.create({
        data: {
          orderNumber, userId: session.userId, status: "CONFIRMED",
          addressSnapshot: session.addressSnapshot as object,
          subtotal: session.subtotal, discount: session.discount,
          shippingCharge: session.shippingCharge, total: session.total,
          couponId: session.couponId, razorpayOrderId, razorpayPaymentId,
          items: {
            create: cartSnapshot.map((item) => ({
              productId: item.productId, variantId: item.variantId,
              quantity: item.quantity, price: item.price, total: item.total,
            })),
          },
        },
      });

      for (const item of cartSnapshot) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stockQuantity: { decrement: item.quantity }, reservedQuantity: { decrement: item.quantity }, reservedUntil: null },
        });
      }

      if (session.couponId) {
        const alreadyUsed = await tx.couponUsage.findFirst({ where: { couponId: session.couponId, userId: session.userId } });
        if (!alreadyUsed) {
          await tx.couponUsage.create({ data: { couponId: session.couponId, userId: session.userId, orderId: created.id } });
          await tx.coupon.update({ where: { id: session.couponId }, data: { usageCount: { increment: 1 } } });
        }
      }

      await tx.auditLog.create({
        data: { action: "PAYMENT_CONFIRMED_WEBHOOK", entityType: "Order", entityId: created.id, changes: { razorpayOrderId, razorpayPaymentId, orderNumber } },
      });
      await tx.checkoutSession.delete({ where: { id: session.id } });

      return created;
    }, { timeout: 15_000 });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      const existing = await prisma.order.findFirst({
        where: { razorpayOrderId },
        select: { id: true, orderNumber: true },
      });
      if (existing) {
        return { orderId: existing.id, orderNumber: existing.orderNumber, alreadyProcessed: true };
      }
    }
    throw err;
  }

  await clearCart(session.userId).catch(() => null);
  await sendOrderConfirmationEmail(order.id).catch((err) => console.error("Email failed:", err));

  return { orderId: order.id, orderNumber: order.orderNumber, alreadyProcessed: false };
}

export async function releaseCheckoutSession(razorpayOrderId: string): Promise<void> {
  const session = await prisma.checkoutSession.findUnique({
    where: { razorpayOrderId },
  });
  if (!session) return;

  const cartSnapshot = session.cartSnapshot as Array<{ variantId: string; quantity: number }>;

  await prisma.$transaction(async (tx) => {
    for (const item of cartSnapshot) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          reservedQuantity: { decrement: item.quantity },
          reservedUntil: null,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        action: "PAYMENT_FAILED",
        entityType: "CheckoutSession",
        entityId: session.id,
        changes: { razorpayOrderId },
      },
    });

    await tx.checkoutSession.delete({ where: { id: session.id } });
  });
}
