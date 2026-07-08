import { prisma } from "@/lib/prisma";

const wishlistProductSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  salePrice: true,
  status: true,
  isFeatured: true,
  isNewArrival: true,
  isBestSeller: true,
  category: { select: { id: true, name: true, slug: true } },
  images: {
    select: { id: true, url: true, alt: true, isPrimary: true, sortOrder: true },
    orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }],
    take: 1,
  },
  variants: {
    where: { isActive: true },
    select: { id: true, sku: true, attributes: true, price: true, salePrice: true, stockQuantity: true },
    orderBy: { stockQuantity: "desc" as const },
    take: 1,
  },
};

export async function getWishlist(userId: string) {
  const items = await prisma.wishlist.findMany({
    where: { userId },
    select: {
      id: true,
      productId: true,
      createdAt: true,
      product: { select: wishlistProductSelect },
    },
    orderBy: { createdAt: "desc" },
  });
  return items;
}

export async function getWishlistProductIds(userId: string): Promise<string[]> {
  const items = await prisma.wishlist.findMany({
    where: { userId },
    select: { productId: true },
  });
  return items.map((i) => i.productId);
}

export async function addToWishlist(userId: string, productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, status: true } });
  if (!product || product.status !== "ACTIVE") {
    throw Object.assign(new Error("Product not found or inactive"), { code: "NOT_FOUND" });
  }

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (existing) {
    throw Object.assign(new Error("Product already in wishlist"), { code: "CONFLICT" });
  }

  return prisma.wishlist.create({
    data: { userId, productId },
    select: { id: true, productId: true, createdAt: true },
  });
}

export async function removeFromWishlist(userId: string, productId: string) {
  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (!existing) {
    throw Object.assign(new Error("Wishlist item not found"), { code: "NOT_FOUND" });
  }
  return prisma.wishlist.delete({ where: { userId_productId: { userId, productId } } });
}

export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
  const item = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
    select: { id: true },
  });
  return !!item;
}

export async function moveToCart(userId: string, productId: string, variantId?: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      status: true,
      variants: {
        where: { isActive: true, stockQuantity: { gt: 0 } },
        select: { id: true },
        orderBy: { stockQuantity: "desc" },
        take: 1,
      },
    },
  });

  if (!product || product.status !== "ACTIVE") {
    throw Object.assign(new Error("Product not found or inactive"), { code: "NOT_FOUND" });
  }

  const resolvedVariantId = variantId ?? product.variants[0]?.id;
  if (!resolvedVariantId) {
    throw Object.assign(new Error("No available variant in stock"), { code: "OUT_OF_STOCK" });
  }

  await prisma.$transaction(async (tx) => {
    let cart = await tx.cart.findUnique({ where: { userId }, select: { id: true } });
    if (!cart) {
      cart = await tx.cart.create({ data: { userId }, select: { id: true } });
    }

    const existingItem = await tx.cartItem.findFirst({
      where: { cartId: cart.id, productId, variantId: resolvedVariantId },
      select: { id: true, quantity: true },
    });

    if (existingItem) {
      await tx.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + 1 },
      });
    } else {
      await tx.cartItem.create({
        data: { cartId: cart.id, productId, variantId: resolvedVariantId, quantity: 1 },
      });
    }

    await tx.wishlist.deleteMany({ where: { userId, productId } });
  });

  return { moved: true, variantId: resolvedVariantId };
}
