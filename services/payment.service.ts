import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { clearCart } from "@/services/cart.service";
import { sendOrderConfirmationEmail } from "@/emails/OrderConfirmationEmail";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface InitiatePaymentResult {
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  orderNumber: string;
}

// ─── Signature helpers ────────────────────────────────────────────────────────

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected);
  const sigBuf = Buffer.from(signature);
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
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

// ─── Initiate Payment ─────────────────────────────────────────────────────────

export async function initiatePayment(
  orderId: string,
  userId: string
): Promise<InitiatePaymentResult> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { id: true, userId: true, orderNumber: true, total: true, status: true, razorpayOrderId: true },
  });

  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });
  if (order.userId !== userId) throw Object.assign(new Error("Unauthorized"), { code: "FORBIDDEN" });
  if (!["PENDING", "PAYMENT_FAILED"].includes(order.status))
    throw Object.assign(new Error("Order cannot be paid"), { code: "INVALID_STATUS" });

  const rzp = getRazorpay();
  const amountPaise = Math.round(Number(order.total) * 100);

  const rzpOrder = await rzp.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: order.orderNumber,
    notes: { orderId: order.id },
  });

  await prisma.order.update({
    where: { id: orderId },
    data: { razorpayOrderId: rzpOrder.id },
  });

  return {
    razorpayOrderId: rzpOrder.id,
    amount: amountPaise,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID ?? "",
    orderNumber: order.orderNumber,
  };
}

// ─── Confirm Payment (webhook: payment.captured) ─────────────────────────────

export async function confirmPayment(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): Promise<{ alreadyProcessed: boolean }> {
  const order = await prisma.order.findFirst({
    where: { razorpayOrderId },
    include: {
      items: { select: { variantId: true, quantity: true, productId: true } },
      coupon: { select: { id: true } },
    },
  });

  if (!order) {
    throw Object.assign(new Error("Order not found for razorpay order: " + razorpayOrderId), { code: "NOT_FOUND" });
  }

  if (order.status === "CONFIRMED") return { alreadyProcessed: true };

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: {
        status: "CONFIRMED",
        razorpayPaymentId,
        razorpaySignature,
      },
    });

    for (const item of order.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: {
          stockQuantity: { decrement: item.quantity },
          reservedQuantity: { decrement: item.quantity },
          reservedUntil: null,
        },
      });
    }

    if (order.couponId) {
      const alreadyUsed = await tx.couponUsage.findUnique({
        where: { orderId: order.id },
      });
      if (!alreadyUsed) {
        await tx.couponUsage.create({
          data: {
            couponId: order.couponId,
            userId: order.userId,
            orderId: order.id,
          },
        });
        await tx.coupon.update({
          where: { id: order.couponId },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        action: "PAYMENT_CONFIRMED",
        entityType: "Order",
        entityId: order.id,
        changes: { razorpayOrderId, razorpayPaymentId, orderNumber: order.orderNumber },
      },
    });
  }, { timeout: 15_000 });

  await clearCart(order.userId).catch(() => null);

  await sendOrderConfirmationEmail(order.id).catch((err) => {
    console.error("Confirmation email failed:", err);
  });

  return { alreadyProcessed: false };
}

// ─── Fail Payment (webhook: payment.failed) ───────────────────────────────────

export async function failPayment(razorpayOrderId: string): Promise<{ alreadyProcessed: boolean }> {
  const order = await prisma.order.findFirst({
    where: { razorpayOrderId },
    include: { items: { select: { variantId: true, quantity: true } } },
  });

  if (!order) {
    throw Object.assign(new Error("Order not found for razorpay order: " + razorpayOrderId), { code: "NOT_FOUND" });
  }

  if (order.status === "PAYMENT_FAILED") return { alreadyProcessed: true };

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { status: "PAYMENT_FAILED" },
    });

    for (const item of order.items) {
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
        entityType: "Order",
        entityId: order.id,
        changes: { razorpayOrderId, orderNumber: order.orderNumber },
      },
    });
  });

  return { alreadyProcessed: false };
}
