import { prisma } from "@/lib/prisma";
import { getAddress } from "@/services/address.service";
import { getCart } from "@/services/cart.service";
import { validateCoupon } from "@/services/coupon.service";
import { sendOrderStatusEmail } from "@/emails/OrderStatusEmail";
import { getRazorpay } from "@/lib/razorpay";
import type { CreateOrderInput } from "@/schemas/order.schema";
import type { OrderStatus, Prisma } from "@prisma/client";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_CHARGE = 99;
const RESERVATION_MINUTES = 30;

export interface OrderResult {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  discount: number;
  shippingCharge: number;
  total: number;
  couponCode?: string;
  createdAt: Date;
}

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

export async function createOrder(userId: string, input: CreateOrderInput): Promise<OrderResult> {
  const cart = await getCart(userId);
  if (!cart || cart.items.length === 0)
    throw Object.assign(new Error("Your cart is empty"), { code: "EMPTY_CART" });

  const address = await getAddress(userId, input.addressId);

  let subtotal = 0;
  for (const item of cart.items) {
    subtotal += effectiveItemPrice(item) * item.quantity;
  }
  subtotal = Math.round(subtotal * 100) / 100;

  let couponId: string | null = null;
  let couponCode: string | undefined;
  let discount = 0;
  let freeShipping = false;

  if (input.couponCode) {
    const validation = await validateCoupon(input.couponCode, userId, subtotal);
    if (!validation.valid)
      throw Object.assign(new Error(validation.error), { code: "INVALID_COUPON" });
    couponId = validation.couponId;
    couponCode = validation.code;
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

  const order = await prisma.$transaction(async (tx) => {
    for (const item of cart.items) {
      await tx.$queryRaw`SELECT id FROM product_variants WHERE id = ${item.variantId} FOR UPDATE`;

      const variant = await tx.productVariant.findUnique({
        where: { id: item.variantId },
        select: { stockQuantity: true, reservedQuantity: true, isActive: true, product: { select: { name: true } } },
      });

      if (!variant || !variant.isActive)
        throw Object.assign(new Error("A product variant is no longer available"), { code: "VARIANT_UNAVAILABLE" });

      const available = variant.stockQuantity - variant.reservedQuantity;
      if (available < item.quantity)
        throw Object.assign(
          new Error(`Not enough stock for ${(variant.product as { name: string }).name ?? "an item"}`),
          { code: "INSUFFICIENT_STOCK" }
        );
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const todayCount = await tx.order.count({
      where: { createdAt: { gte: todayStart, lt: todayEnd } },
    });
    const ymd = `${todayStart.getFullYear()}${String(todayStart.getMonth() + 1).padStart(2, "0")}${String(todayStart.getDate()).padStart(2, "0")}`;
    const seq = String(todayCount + 1).padStart(4, "0");
    const orderNumber = `ETH-${ymd}-${seq}`;

    const created = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: "PENDING",
        addressSnapshot,
        subtotal,
        discount,
        shippingCharge,
        total,
        couponId,
        notes: input.notes ?? null,
        items: {
          create: cart.items.map((item) => {
            const price = effectiveItemPrice(item);
            return {
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              price,
              total: Math.round(price * item.quantity * 100) / 100,
            };
          }),
        },
      },
    });

    for (const item of cart.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { reservedQuantity: { increment: item.quantity }, reservedUntil },
      });
    }

    return created;
  }, { timeout: 15_000 });

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    subtotal,
    discount,
    shippingCharge,
    total,
    couponCode,
    createdAt: order.createdAt,
  };
}

// ─── Valid status transitions ─────────────────────────────────────────────────

const ALLOWED_TRANSITIONS: Record<string, OrderStatus[]> = {
  PENDING:        ["CONFIRMED", "CANCELLED"],
  CONFIRMED:      ["PROCESSING", "CANCELLED"],
  PROCESSING:     ["SHIPPED"],
  SHIPPED:        ["DELIVERED"],
  DELIVERED:      [],
  CANCELLED:      [],
  PAYMENT_FAILED: [],
  RETURNED:       [],
};

// ─── Shared order select ──────────────────────────────────────────────────────

const orderDetailSelect = {
  id: true,
  orderNumber: true,
  status: true,
  subtotal: true,
  discount: true,
  shippingCharge: true,
  total: true,
  trackingNumber: true,
  razorpayOrderId: true,
  razorpayPaymentId: true,
  notes: true,
  addressSnapshot: true,
  createdAt: true,
  updatedAt: true,
  coupon: { select: { code: true } },
  items: {
    select: {
      id: true,
      quantity: true,
      price: true,
      total: true,
      product: { select: { id: true, name: true, slug: true, images: { select: { url: true, isPrimary: true }, orderBy: [{ isPrimary: "desc" as const }], take: 1 } } },
      variant: { select: { id: true, sku: true, attributes: true } },
    },
  },
};

// ─── Customer: order history ──────────────────────────────────────────────────

export async function getOrderHistory(userId: string, page = 1, limit = 10, status?: OrderStatus) {
  const where = { userId, ...(status ? { status } : {}) };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        createdAt: true,
        trackingNumber: true,
        items: {
          select: {
            quantity: true,
            product: { select: { name: true, images: { select: { url: true, isPrimary: true }, orderBy: [{ isPrimary: "desc" as const }], take: 1 } } },
          },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
}

// ─── Customer: order detail ───────────────────────────────────────────────────

export async function getOrderDetail(userId: string, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: orderDetailSelect,
  });
  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });
  if (order.addressSnapshot && typeof order.addressSnapshot === "object" && "userId" in order.addressSnapshot) {
    // paranoia check — userId is not stored in snapshot, use DB check below
  }
  const isOwner = await prisma.order.count({ where: { id: orderId, userId } });
  if (!isOwner) throw Object.assign(new Error("Forbidden"), { code: "FORBIDDEN" });
  return order;
}

// ─── Customer: cancel order ───────────────────────────────────────────────────

export async function cancelOrder(userId: string, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { select: { variantId: true, quantity: true } } },
  });
  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });
  if (order.userId !== userId) throw Object.assign(new Error("Forbidden"), { code: "FORBIDDEN" });
  if (!["PENDING", "CONFIRMED"].includes(order.status))
    throw Object.assign(new Error("Only PENDING or CONFIRMED orders can be cancelled"), { code: "INVALID_STATUS" });
  const ageMs = Date.now() - order.createdAt.getTime();
  if (ageMs > 24 * 60 * 60 * 1000)
    throw Object.assign(new Error("Orders older than 24 hours cannot be cancelled"), { code: "TOO_LATE" });

  const isConfirmed = order.status === "CONFIRMED";

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status: "CANCELLED" } });

    for (const item of order.items) {
      if (isConfirmed) {
        // Stock was physically deducted on confirmation — restore it
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stockQuantity: { increment: item.quantity }, isActive: true },
        });
      } else {
        // Stock was only reserved — release the reservation
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { reservedQuantity: { decrement: item.quantity }, reservedUntil: null },
        });
      }
    }

    // Reverse coupon usage for confirmed orders
    if (isConfirmed && order.couponId) {
      await tx.couponUsage.deleteMany({ where: { orderId: order.id } });
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { usageCount: { decrement: 1 } },
      });
    }

    await tx.auditLog.create({
      data: {
        action: "ORDER_CANCELLED_BY_CUSTOMER",
        entityType: "Order",
        entityId: orderId,
        changes: { orderNumber: order.orderNumber, wasConfirmed: isConfirmed },
      },
    });
  });
}

// ─── Admin: list orders ───────────────────────────────────────────────────────

export interface AdminOrderFilters {
  status?: OrderStatus;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}

export async function getAdminOrders(filters: AdminOrderFilters = {}) {
  const { status, search, dateFrom, dateTo, page = 1, limit = 20 } = filters;
  const where: Prisma.OrderWhereInput = {};
  if (status) where.status = status;
  if (dateFrom || dateTo) where.createdAt = { ...(dateFrom ? { gte: dateFrom } : {}), ...(dateTo ? { lte: dateTo } : {}) };
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      { user: { name: { contains: search, mode: "insensitive" } } },
      { user: { email: { contains: search, mode: "insensitive" } } },
    ];
  }
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        total: true,
        subtotal: true,
        discount: true,
        shippingCharge: true,
        trackingNumber: true,
        razorpayPaymentId: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
        items: { select: { quantity: true }, take: 1 },
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
}

// ─── Admin: get order detail ──────────────────────────────────────────────────

export async function getAdminOrderDetail(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      ...orderDetailSelect,
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });
  return order;
}

// ─── Admin: update order status ───────────────────────────────────────────────

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  trackingNumber?: string,
  adminUserId?: string
) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true, orderNumber: true, status: true, userId: true, couponId: true,
      user: { select: { name: true, email: true } },
      items: { select: { variantId: true, quantity: true } },
    },
  });
  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });

  const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(newStatus))
    throw Object.assign(new Error(`Cannot transition from ${order.status} to ${newStatus}`), { code: "INVALID_TRANSITION" });

  if (newStatus === "SHIPPED" && !trackingNumber?.trim())
    throw Object.assign(new Error("Tracking number is required when shipping an order"), { code: "TRACKING_REQUIRED" });

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: newStatus, ...(trackingNumber ? { trackingNumber: trackingNumber.trim() } : {}) },
    });

    // Restore stock when admin cancels an order
    if (newStatus === "CANCELLED") {
      const stockWasDeducted = ["CONFIRMED", "PROCESSING"].includes(order.status);
      for (const item of order.items) {
        if (stockWasDeducted) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQuantity: { increment: item.quantity }, isActive: true },
          });
        } else if (order.status === "PENDING") {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { reservedQuantity: { decrement: item.quantity }, reservedUntil: null },
          });
        }
      }
      if (stockWasDeducted && order.couponId) {
        await tx.couponUsage.deleteMany({ where: { orderId: order.id } });
        await tx.coupon.update({
          where: { id: order.couponId },
          data: { usageCount: { decrement: 1 } },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: "ORDER_STATUS_UPDATED",
        entityType: "Order",
        entityId: orderId,
        changes: { from: order.status, to: newStatus, trackingNumber: trackingNumber ?? null },
      },
    });
  });

  await sendOrderStatusEmail({
    orderId,
    orderNumber: order.orderNumber,
    newStatus,
    userEmail: order.user.email,
    userName: order.user.name,
    trackingNumber,
  }).catch((err) => console.error("Status email failed:", err));
}

// ─── Admin: refund ────────────────────────────────────────────────────────────

export async function triggerRefund(orderId: string, adminUserId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true, orderNumber: true, status: true, total: true,
      razorpayPaymentId: true, couponId: true,
      items: { select: { variantId: true, quantity: true } },
    },
  });
  if (!order) throw Object.assign(new Error("Order not found"), { code: "NOT_FOUND" });
  if (!["CONFIRMED", "DELIVERED"].includes(order.status))
    throw Object.assign(new Error("Only CONFIRMED or DELIVERED orders can be refunded"), { code: "INVALID_STATUS" });
  if (!order.razorpayPaymentId)
    throw Object.assign(new Error("No payment ID on record for this order"), { code: "NO_PAYMENT" });

  const amountPaise = Math.round(Number(order.total) * 100);
  const isTestPayment = order.razorpayPaymentId.startsWith("pay_TEST_");

  let refundId: string | null = null;
  if (!isTestPayment) {
    const rzp = getRazorpay();
    const refund = await rzp.payments.refund(order.razorpayPaymentId, { amount: amountPaise, speed: "normal" });
    refundId = (refund as { id?: string }).id ?? null;
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status: "RETURNED" } });

    for (const item of order.items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stockQuantity: { increment: item.quantity }, isActive: true },
      });
    }

    if (order.couponId) {
      await tx.couponUsage.deleteMany({ where: { orderId: order.id } });
      await tx.coupon.update({
        where: { id: order.couponId },
        data: { usageCount: { decrement: 1 } },
      });
    }

    await tx.auditLog.create({
      data: {
        userId: adminUserId,
        action: "ORDER_REFUNDED",
        entityType: "Order",
        entityId: orderId,
        changes: { refundId, amount: amountPaise / 100, orderNumber: order.orderNumber, testMode: isTestPayment },
      },
    });
  });

  return { refundId, amount: amountPaise / 100, testMode: isTestPayment };
}

// ─── Admin: CSV export ────────────────────────────────────────────────────────

export async function exportOrdersCsv(dateFrom?: Date, dateTo?: Date) {
  const where: Prisma.OrderWhereInput = {};
  if (dateFrom || dateTo) where.createdAt = { ...(dateFrom ? { gte: dateFrom } : {}), ...(dateTo ? { lte: dateTo } : {}) };

  const orders = await prisma.order.findMany({
    where,
    select: {
      orderNumber: true,
      createdAt: true,
      status: true,
      subtotal: true,
      discount: true,
      shippingCharge: true,
      total: true,
      trackingNumber: true,
      razorpayPaymentId: true,
      addressSnapshot: true,
      user: { select: { name: true, email: true, phone: true } },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const escape = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const headers = [
    "Order Number","Date","Customer Name","Email","Phone",
    "Items","Subtotal","Discount","Shipping","Total",
    "Payment Status","Order Status","Tracking Number","Delivery Address",
  ];

  const rows = orders.map((o) => {
    const addr = o.addressSnapshot as { name?: string; line1?: string; city?: string; state?: string; pincode?: string } | null;
    const addrStr = addr ? `${addr.line1 ?? ""}, ${addr.city ?? ""}, ${addr.state ?? ""} ${addr.pincode ?? ""}` : "";
    const payStatus = o.razorpayPaymentId ? "Paid" : o.status === "PAYMENT_FAILED" ? "Failed" : "Pending";
    return [
      escape(o.orderNumber),
      escape(o.createdAt.toISOString().slice(0, 10)),
      escape(o.user.name),
      escape(o.user.email),
      escape(o.user.phone ?? ""),
      escape(String(o._count.items)),
      escape(String(Number(o.subtotal))),
      escape(String(Number(o.discount))),
      escape(String(Number(o.shippingCharge))),
      escape(String(Number(o.total))),
      escape(payStatus),
      escape(o.status),
      escape(o.trackingNumber ?? ""),
      escape(addrStr),
    ].join(",");
  });

  return [headers.map(escape).join(","), ...rows].join("\n");
}
