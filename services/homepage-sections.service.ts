import { prisma } from "@/lib/prisma";
import { generateSlug, ensureUniqueSlug } from "@/lib/slug";

// ── Public types ──────────────────────────────────────────────────────────────

export interface PublicSectionProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  image: string | null;
  imageAlt: string | null;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  displayOrder: number;
}

export interface PublicSectionCategoryBlock {
  itemId: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  displayOrder: number;
  products: PublicSectionProduct[];
}

export interface PublicHomepageSection {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
  categories: PublicSectionCategoryBlock[];
}

// ── Admin types ───────────────────────────────────────────────────────────────

export interface AdminSectionProduct {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string | null;
  productPrice: number;
  displayOrder: number;
}

export interface AdminSectionItem {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  categoryImage: string | null;
  displayOrder: number;
  isActive: boolean;
  products: AdminSectionProduct[];
}

export interface AdminHomepageSection {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  items: AdminSectionItem[];
}

// ── Public: active sections for homepage ──────────────────────────────────────

export async function getPublicHomepageSections(): Promise<PublicHomepageSection[]> {
  const sections = await prisma.homepageSection.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      items: {
        where: { isActive: true },
        orderBy: { displayOrder: "asc" },
        include: {
          category: { select: { id: true, name: true, slug: true, isActive: true } },
          products: {
            orderBy: { displayOrder: "asc" },
            include: {
              product: {
                select: {
                  id: true, name: true, slug: true,
                  price: true, salePrice: true,
                  isFeatured: true, isNewArrival: true, isBestSeller: true,
                  status: true,
                  images: {
                    where: { isPrimary: true },
                    take: 1,
                    select: { url: true, alt: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return sections
    .map((s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      displayOrder: s.displayOrder,
      categories: s.items
        .filter((item) => item.category.isActive)
        .map((item) => ({
          itemId: item.id,
          categoryId: item.categoryId,
          categoryName: item.category.name,
          categorySlug: item.category.slug,
          displayOrder: item.displayOrder,
          products: item.products
            .filter((p) => p.product.status === "ACTIVE")
            .map((p) => ({
              id: p.product.id,
              name: p.product.name,
              slug: p.product.slug,
              price: Number(p.product.price),
              salePrice: p.product.salePrice != null ? Number(p.product.salePrice) : null,
              image: p.product.images[0]?.url ?? null,
              imageAlt: p.product.images[0]?.alt ?? null,
              isFeatured: p.product.isFeatured,
              isNewArrival: p.product.isNewArrival,
              isBestSeller: p.product.isBestSeller,
              displayOrder: p.displayOrder,
            })),
        }))
        .filter((block) => block.products.length > 0),
    }))
    .filter((s) => s.categories.length > 0);
}

// ── Admin: list all sections ──────────────────────────────────────────────────

export async function getAdminHomepageSections(): Promise<AdminHomepageSection[]> {
  const sections = await prisma.homepageSection.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      items: {
        orderBy: { displayOrder: "asc" },
        include: {
          category: { select: { id: true, name: true, slug: true, image: true } },
          products: {
            orderBy: { displayOrder: "asc" },
            include: {
              product: {
                select: {
                  id: true, name: true, slug: true, price: true,
                  images: { where: { isPrimary: true }, take: 1, select: { url: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  return sections.map((s) => ({
    id: s.id,
    title: s.title,
    slug: s.slug,
    displayOrder: s.displayOrder,
    isActive: s.isActive,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    items: s.items.map((item) => ({
      id: item.id,
      categoryId: item.categoryId,
      categoryName: item.category.name,
      categorySlug: item.category.slug,
      categoryImage: item.category.image,
      displayOrder: item.displayOrder,
      isActive: item.isActive,
      products: item.products.map((p) => ({
        id: p.id,
        productId: p.productId,
        productName: p.product.name,
        productSlug: p.product.slug,
        productImage: p.product.images[0]?.url ?? null,
        productPrice: Number(p.product.price),
        displayOrder: p.displayOrder,
      })),
    })),
  }));
}

// ── Admin: get products from a category (for picker) ─────────────────────────

export async function getCategoryProductsForPicker(categoryId: string) {
  return prisma.product.findMany({
    where: { categoryId, status: "ACTIVE" },
    orderBy: { name: "asc" },
    select: {
      id: true, name: true, slug: true, price: true,
      images: { where: { isPrimary: true }, take: 1, select: { url: true } },
    },
  });
}

// ── Admin: create section ─────────────────────────────────────────────────────

export async function createHomepageSection(input: {
  title: string;
  slug?: string;
  displayOrder?: number;
  isActive?: boolean;
}): Promise<AdminHomepageSection> {
  const baseSlug = input.slug?.trim() || generateSlug(input.title);
  const [existing, count] = await Promise.all([
    prisma.homepageSection.findMany({ select: { slug: true } }),
    prisma.homepageSection.count(),
  ]);
  const slug = ensureUniqueSlug(baseSlug, existing.map((s) => s.slug));
  const displayOrder = input.displayOrder ?? count;

  const section = await prisma.homepageSection.create({
    data: { title: input.title.trim(), slug, displayOrder, isActive: input.isActive ?? true },
    include: { items: true },
  });

  return { ...section, items: [] };
}

// ── Admin: update section ─────────────────────────────────────────────────────

export async function updateHomepageSection(
  id: string,
  input: { title?: string; slug?: string; displayOrder?: number; isActive?: boolean }
) {
  const data: Record<string, unknown> = {};
  if (input.title !== undefined) data.title = input.title.trim();
  if (input.slug !== undefined) data.slug = input.slug.trim();
  if (input.displayOrder !== undefined) data.displayOrder = input.displayOrder;
  if (input.isActive !== undefined) data.isActive = input.isActive;
  return prisma.homepageSection.update({ where: { id }, data });
}

// ── Admin: delete section ─────────────────────────────────────────────────────

export async function deleteHomepageSection(id: string) {
  await prisma.homepageSection.delete({ where: { id } });
}

// ── Admin: add category to section ───────────────────────────────────────────

export async function addCategoryToSection(
  sectionId: string,
  categoryId: string,
  displayOrder?: number
) {
  const order = displayOrder ?? (await prisma.homepageCategoryItem.count({ where: { sectionId } }));
  return prisma.homepageCategoryItem.create({
    data: { sectionId, categoryId, displayOrder: order, isActive: true },
  });
}

// ── Admin: update section item ────────────────────────────────────────────────

export async function updateSectionItem(
  itemId: string,
  input: { displayOrder?: number; isActive?: boolean }
) {
  return prisma.homepageCategoryItem.update({
    where: { id: itemId },
    data: {
      ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
  });
}

// ── Admin: remove category from section ──────────────────────────────────────

export async function removeCategoryFromSection(itemId: string) {
  await prisma.homepageCategoryItem.delete({ where: { id: itemId } });
}

// ── Admin: add product to section category block ──────────────────────────────

export async function addProductToSectionItem(
  itemId: string,
  productId: string,
  displayOrder?: number
) {
  const order = displayOrder ?? (await prisma.homepageCategoryProduct.count({ where: { itemId } }));
  return prisma.homepageCategoryProduct.create({
    data: { itemId, productId, displayOrder: order },
  });
}

// ── Admin: remove product from section category block ────────────────────────

export async function removeProductFromSectionItem(id: string) {
  await prisma.homepageCategoryProduct.delete({ where: { id } });
}

// ── Admin: update product display order ──────────────────────────────────────

export async function updateSectionProduct(id: string, displayOrder: number) {
  return prisma.homepageCategoryProduct.update({
    where: { id },
    data: { displayOrder },
  });
}
