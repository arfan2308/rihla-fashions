import { prisma } from "@/lib/prisma";
import { generateSlug } from "@/lib/slug";
import { generateSku } from "@/lib/sku";
import { sanitizeCmsHtml } from "@/lib/sanitize";
import type { CreateProductInput, UpdateProductInput, VariantInput } from "@/schemas/product.schema";
import type { ProductStatus } from "@prisma/client";

const imageSelect = {
  id: true, url: true, publicId: true, alt: true,
  width: true, height: true, sortOrder: true, isPrimary: true,
};

const variantSelect = {
  id: true, sku: true, attributes: true,
  price: true, salePrice: true,
  stockQuantity: true, reservedQuantity: true,
  lowStockThreshold: true, isActive: true,
};

const productListSelect = {
  id: true, name: true, slug: true, description: true,
  price: true, salePrice: true, status: true,
  isFeatured: true, isNewArrival: true, isBestSeller: true,
  tags: true, categoryId: true,
  createdAt: true, updatedAt: true,
  category: { select: { id: true, name: true, slug: true } },
  images: { select: imageSelect, orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }], take: 1 },
  variants: { select: variantSelect, where: { isActive: true } },
  _count: { select: { reviews: true } },
};

const productDetailSelect = {
  ...productListSelect,
  seoTitle: true, metaDescription: true, canonicalUrl: true,
  images: { select: imageSelect, orderBy: [{ isPrimary: "desc" as const }, { sortOrder: "asc" as const }] },
  variants: { select: variantSelect },
};

export interface ProductFilters {
  categoryId?: string;
  categorySlug?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: "price_asc" | "price_desc" | "newest" | "name";
}

export async function listProducts(filters: ProductFilters = {}) {
  const { page = 1, limit = 24, sortBy = "newest", ...rest } = filters;
  const skip = (page - 1) * limit;

  const where = buildWhere({ ...rest, status: "ACTIVE" });
  const orderBy = buildOrderBy(sortBy);

  const [data, total] = await Promise.all([
    prisma.product.findMany({ where, select: productListSelect, orderBy, skip, take: limit }),
    prisma.product.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: productDetailSelect,
  });
  if (product && product.description) {
    return { ...product, description: sanitizeCmsHtml(product.description) };
  }
  return product;
}

export async function getProductBySlugAdmin(slug: string) {
  return prisma.product.findFirst({
    where: { slug },
    select: productDetailSelect,
  });
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    select: productDetailSelect,
  });
}

export async function getFeaturedProducts(limit = 8) {
  return prisma.product.findMany({
    where: { isFeatured: true, status: "ACTIVE" },
    select: productListSelect,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
}

export async function getNewArrivals(limit = 8) {
  return prisma.product.findMany({
    where: { isNewArrival: true, status: "ACTIVE" },
    select: productListSelect,
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getBestSellers(limit = 8) {
  return prisma.product.findMany({
    where: { isBestSeller: true, status: "ACTIVE" },
    select: productListSelect,
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
}

export async function getRelatedProducts(slug: string, limit = 6) {
  const product = await prisma.product.findFirst({ where: { slug }, select: { id: true, categoryId: true } });
  if (!product) return [];
  return prisma.product.findMany({
    where: { categoryId: product.categoryId, status: "ACTIVE", NOT: { id: product.id } },
    select: productListSelect,
    orderBy: { isFeatured: "desc" },
    take: limit,
  });
}

export async function listProductsAdmin(filters: Omit<ProductFilters, "status"> & { status?: ProductStatus | "ALL" } = {}) {
  const { page = 1, limit = 20, sortBy = "newest", status, ...rest } = filters;
  const skip = (page - 1) * limit;
  const where = buildWhere({ ...rest, ...(status && status !== "ALL" ? { status } : {}) });
  const orderBy = buildOrderBy(sortBy);

  const [data, total] = await Promise.all([
    prisma.product.findMany({ where, select: productDetailSelect, orderBy, skip, take: limit }),
    prisma.product.count({ where }),
  ]);

  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}

export async function createProduct(input: CreateProductInput) {
  const slug = input.slug ?? generateSlug(input.name);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new Error(`Slug "${slug}" is already in use`);

  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw new Error("Category not found");

  const { variants, ...productFields } = input;

  return prisma.product.create({
    data: {
      ...productFields,
      slug,
      price: input.price,
      salePrice: input.salePrice ?? null,
      canonicalUrl: input.canonicalUrl || null,
      variants: variants.length
        ? { create: variants.map((v) => buildVariantData(v, input.name)) }
        : undefined,
    },
    select: productDetailSelect,
  });
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new Error("Product not found");

  if (input.slug && input.slug !== product.slug) {
    const existing = await prisma.product.findUnique({ where: { slug: input.slug } });
    if (existing) throw new Error(`Slug "${input.slug}" is already in use`);
  }

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw new Error("Category not found");
  }

  const { variants, ...productFields } = input;

  await prisma.product.update({
    where: { id },
    data: {
      ...productFields,
      price: productFields.price,
      salePrice: "salePrice" in productFields ? (productFields.salePrice ?? null) : undefined,
      canonicalUrl: productFields.canonicalUrl || undefined,
    },
  });

  if (variants !== undefined) {
    await syncVariants(id, variants, product.name);
  }

  return prisma.product.findUnique({ where: { id }, select: productDetailSelect });
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new Error("Product not found");
  return prisma.product.update({
    where: { id },
    data: { status: "ARCHIVED" },
    select: { id: true, status: true },
  });
}

export async function duplicateProduct(id: string) {
  const original = await prisma.product.findUnique({
    where: { id },
    select: productDetailSelect,
  });
  if (!original) throw new Error("Product not found");

  const baseSlug = `${original.slug}-copy`;
  const existing = await prisma.product.findMany({
    where: { slug: { startsWith: baseSlug } },
    select: { slug: true },
  });
  const existingSlugs = existing.map((p) => p.slug);
  let newSlug = baseSlug;
  let counter = 2;
  while (existingSlugs.includes(newSlug)) { newSlug = `${baseSlug}-${counter++}`; }

  return prisma.product.create({
    data: {
      name: `${original.name} (Copy)`,
      slug: newSlug,
      description: original.description,
      categoryId: original.categoryId,
      price: original.price,
      salePrice: original.salePrice,
      status: "DRAFT",
      isFeatured: false,
      isNewArrival: false,
      isBestSeller: false,
      tags: original.tags,
      seoTitle: original.seoTitle,
      metaDescription: original.metaDescription,
      variants: {
        create: original.variants.map((v) => ({
          sku: `${v.sku}-COPY`,
          attributes: v.attributes as Record<string, string>,
          price: v.price,
          salePrice: v.salePrice,
          stockQuantity: 0,
          lowStockThreshold: v.lowStockThreshold,
          isActive: v.isActive,
        })),
      },
    },
    select: productDetailSelect,
  });
}

export async function bulkUpdateStatus(ids: string[], status: ProductStatus) {
  return prisma.product.updateMany({ where: { id: { in: ids } }, data: { status } });
}

function buildVariantData(v: VariantInput, productName: string) {
  return {
    sku: v.sku ?? generateSku(productName, v.attributes),
    attributes: v.attributes,
    price: v.price ?? null,
    salePrice: v.salePrice ?? null,
    stockQuantity: v.stockQuantity,
    lowStockThreshold: v.lowStockThreshold,
    isActive: v.isActive,
  };
}

async function syncVariants(productId: string, variants: VariantInput[], productName: string) {
  const existing = await prisma.productVariant.findMany({ where: { productId } });
  const inputIds = variants.filter((v) => v.id).map((v) => v.id!);
  const toRemove = existing.filter((e) => !inputIds.includes(e.id));

  if (toRemove.length) {
    const removeIds = toRemove.map((d) => d.id);

    const referenced = await prisma.cartItem.findMany({
      where: { variantId: { in: removeIds } },
      select: { variantId: true },
    });
    const referencedIds = new Set(referenced.map((r) => r.variantId));

    const hardDelete = removeIds.filter((id) => !referencedIds.has(id));
    const softDeactivate = removeIds.filter((id) => referencedIds.has(id));

    if (hardDelete.length) {
      await prisma.productVariant.deleteMany({ where: { id: { in: hardDelete } } });
    }
    if (softDeactivate.length) {
      await prisma.productVariant.updateMany({
        where: { id: { in: softDeactivate } },
        data: { isActive: false },
      });
    }
  }

  for (const v of variants) {
    const data = buildVariantData(v, productName);
    if (v.id) {
      await prisma.productVariant.update({ where: { id: v.id }, data });
    } else {
      await prisma.productVariant.create({ data: { productId, ...data } });
    }
  }
}

function buildWhere(filters: Omit<ProductFilters, "page" | "limit" | "sortBy">) {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.categorySlug ? { category: { slug: filters.categorySlug } } : {}),
    ...(filters.isFeatured !== undefined ? { isFeatured: filters.isFeatured } : {}),
    ...(filters.isNewArrival !== undefined ? { isNewArrival: filters.isNewArrival } : {}),
    ...(filters.isBestSeller !== undefined ? { isBestSeller: filters.isBestSeller } : {}),
    ...(filters.search
      ? {
          OR: [
            { name: { contains: filters.search, mode: "insensitive" as const } },
            { description: { contains: filters.search, mode: "insensitive" as const } },
            { tags: { has: filters.search } },
          ],
        }
      : {}),
    ...(filters.minPrice || filters.maxPrice
      ? {
          price: {
            ...(filters.minPrice ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice ? { lte: filters.maxPrice } : {}),
          },
        }
      : {}),
  };
}

function buildOrderBy(sortBy: string) {
  switch (sortBy) {
    case "price_asc": return { price: "asc" as const };
    case "price_desc": return { price: "desc" as const };
    case "name": return { name: "asc" as const };
    default: return { createdAt: "desc" as const };
  }
}
