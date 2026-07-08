import { prisma } from "@/lib/prisma";

export interface InventoryRow {
  variantId: string;
  sku: string;
  attributes: Record<string, string>;
  productId: string;
  productName: string;
  productSlug: string;
  initialStock: number;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  orderedQuantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
  isActive: boolean;
  lastUpdatedBy: string | null;
  updatedAt: Date;
}

export async function listInventory(opts: {
  lowStockOnly?: boolean;
  productId?: string;
  limit?: number;
  offset?: number;
}): Promise<{ data: InventoryRow[]; total: number }> {
  const { lowStockOnly = false, productId, limit = 100, offset = 0 } = opts;

  const [variants, orderedGroups] = await Promise.all([
    prisma.productVariant.findMany({
      where: { ...(productId ? { productId } : {}) },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: [{ product: { name: "asc" } }, { sku: "asc" }],
    }),
    prisma.orderItem.groupBy({
      by: ["variantId"],
      _sum: { quantity: true },
      where: {
        order: { status: { in: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] } },
      },
    }),
  ]);

  const orderedMap = new Map(orderedGroups.map((g) => [g.variantId, g._sum.quantity ?? 0]));

  const mapped: InventoryRow[] = variants.map((v) => ({
    variantId: v.id,
    sku: v.sku,
    attributes: v.attributes as Record<string, string>,
    productId: v.productId,
    productName: v.product.name,
    productSlug: v.product.slug,
    initialStock: v.initialStock,
    stockQuantity: v.stockQuantity,
    reservedQuantity: v.reservedQuantity,
    availableQuantity: Math.max(0, v.stockQuantity - v.reservedQuantity),
    orderedQuantity: orderedMap.get(v.id) ?? 0,
    lowStockThreshold: v.lowStockThreshold,
    isLowStock: v.stockQuantity > 0 && v.stockQuantity <= v.lowStockThreshold,
    isOutOfStock: v.stockQuantity === 0,
    isActive: v.isActive,
    lastUpdatedBy: v.lastUpdatedBy,
    updatedAt: v.updatedAt,
  }));

  const filtered = lowStockOnly
    ? mapped.filter((v) => v.isLowStock || v.isOutOfStock)
    : mapped;

  const total = filtered.length;
  const data = filtered.slice(offset, offset + limit);

  return { data, total };
}

export async function adjustStock(
  variantId: string,
  adjustment: { quantity: number; reason: string; adminId: string; adminEmail: string }
): Promise<{ variantId: string; before: number; after: number }> {
  const { quantity, reason, adminId, adminEmail } = adjustment;

  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) throw new Error("Variant not found");

  const before = variant.stockQuantity;
  const after = quantity;

  await prisma.$transaction([
    prisma.productVariant.update({
      where: { id: variantId },
      data: {
        stockQuantity: after,
        lastUpdatedBy: adminEmail,
        isActive: after > 0,
        ...(variant.initialStock === 0 ? { initialStock: after } : {}),
      },
    }),
    prisma.auditLog.create({
      data: {
        userId: adminId,
        action: "STOCK_ADJUSTMENT",
        entityType: "ProductVariant",
        entityId: variantId,
        changes: {
          sku: variant.sku,
          reason,
          before: { stockQuantity: before },
          after: { stockQuantity: after },
          delta: after - before,
        },
      },
    }),
  ]);

  return { variantId, before, after };
}

export async function releaseStaleReservations(): Promise<number> {
  const stale = await prisma.productVariant.findMany({
    where: {
      reservedUntil: { lt: new Date() },
      reservedQuantity: { gt: 0 },
    },
    select: { id: true, reservedQuantity: true },
  });

  if (stale.length === 0) return 0;

  await prisma.$transaction(
    stale.map((v) =>
      prisma.productVariant.update({
        where: { id: v.id },
        data: { reservedQuantity: 0, reservedUntil: null },
      })
    )
  );

  return stale.length;
}
