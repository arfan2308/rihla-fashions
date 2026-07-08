import { prisma } from "@/lib/prisma";

const cartItemSelect = {
  id: true,
  quantity: true,
  productId: true,
  variantId: true,
  product: {
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      salePrice: true,
      status: true,
      images: {
        select: { url: true, alt: true, isPrimary: true },
        orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
        take: 1,
      },
    },
  },
  variant: {
    select: {
      id: true,
      sku: true,
      attributes: true,
      price: true,
      salePrice: true,
      stockQuantity: true,
      isActive: true,
    },
  },
};

export async function getCart(userId: string) {
  return prisma.cart.findUnique({
    where: { userId },
    select: {
      id: true,
      updatedAt: true,
      items: { select: cartItemSelect, orderBy: { createdAt: "asc" } },
    },
  });
}

export async function getOrCreateCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId }, select: { id: true } });
  if (cart) return cart;
  return prisma.cart.create({ data: { userId }, select: { id: true } });
}

export interface AddItemInput {
  productId: string;
  variantId: string;
  quantity?: number;
}

export async function addItem(userId: string, input: AddItemInput) {
  const { productId, variantId, quantity = 1 } = input;

  if (quantity < 1 || quantity > 99) throw Object.assign(new Error("Quantity must be 1–99"), { code: "VALIDATION" });

  const variant = await prisma.productVariant.findUnique({
    where: { id: variantId },
    select: { id: true, isActive: true, stockQuantity: true, productId: true },
  });

  if (!variant || !variant.isActive || variant.productId !== productId) {
    throw Object.assign(new Error("Variant not found or inactive"), { code: "NOT_FOUND" });
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { status: true },
  });

  if (!product || product.status !== "ACTIVE") {
    throw Object.assign(new Error("Product not found or inactive"), { code: "NOT_FOUND" });
  }

  const cart = await getOrCreateCart(userId);

  const existing = await prisma.cartItem.findFirst({
    where: { cartId: cart.id, productId, variantId },
    select: { id: true, quantity: true },
  });

  if (existing) {
    const newQty = Math.min(existing.quantity + quantity, 99);
    return prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
      select: cartItemSelect,
    });
  }

  return prisma.cartItem.create({
    data: { cartId: cart.id, productId, variantId, quantity },
    select: cartItemSelect,
  });
}

export async function updateItemQty(userId: string, itemId: string, quantity: number) {
  if (quantity < 1 || quantity > 99) throw Object.assign(new Error("Quantity must be 1–99"), { code: "VALIDATION" });

  const cart = await prisma.cart.findUnique({ where: { userId }, select: { id: true } });
  if (!cart) throw Object.assign(new Error("Cart not found"), { code: "NOT_FOUND" });

  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id }, select: { id: true } });
  if (!item) throw Object.assign(new Error("Cart item not found"), { code: "NOT_FOUND" });

  return prisma.cartItem.update({ where: { id: itemId }, data: { quantity }, select: cartItemSelect });
}

export async function removeItem(userId: string, itemId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId }, select: { id: true } });
  if (!cart) throw Object.assign(new Error("Cart not found"), { code: "NOT_FOUND" });

  const item = await prisma.cartItem.findFirst({ where: { id: itemId, cartId: cart.id }, select: { id: true } });
  if (!item) throw Object.assign(new Error("Cart item not found"), { code: "NOT_FOUND" });

  return prisma.cartItem.delete({ where: { id: itemId } });
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId }, select: { id: true } });
  if (!cart) return;
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
}

export interface MergeItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export async function mergeGuestCart(userId: string, guestItems: MergeItemInput[]) {
  const cart = await getOrCreateCart(userId);

  for (const guestItem of guestItems) {
    const variant = await prisma.productVariant.findUnique({
      where: { id: guestItem.variantId },
      select: { isActive: true, productId: true },
    });
    if (!variant || !variant.isActive || variant.productId !== guestItem.productId) continue;

    const product = await prisma.product.findUnique({
      where: { id: guestItem.productId },
      select: { status: true },
    });
    if (!product || product.status !== "ACTIVE") continue;

    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId: guestItem.productId, variantId: guestItem.variantId },
      select: { id: true, quantity: true },
    });

    if (existing) {
      const mergedQty = Math.min(Math.max(existing.quantity, guestItem.quantity), 99);
      await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: mergedQty } });
    } else {
      const safeQty = Math.min(Math.max(1, guestItem.quantity), 99);
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId: guestItem.productId, variantId: guestItem.variantId, quantity: safeQty },
      });
    }
  }

  return getCart(userId);
}
