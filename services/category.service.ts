import { prisma } from "@/lib/prisma";
import { generateSlug } from "@/lib/slug";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/schemas/category.schema";

export interface CategoryWithChildren {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  imageAlt: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  children: CategoryWithChildren[];
  _count?: { products: number };
}

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  image: true,
  imageAlt: true,
  parentId: true,
  sortOrder: true,
  isActive: true,
  seoTitle: true,
  metaDescription: true,
  canonicalUrl: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { products: true } },
};

export async function getAllCategories(includeInactive = false) {
  const where = includeInactive ? {} : { isActive: true };
  const flat = await prisma.category.findMany({
    where,
    select: categorySelect,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return buildTree(flat);
}

export async function getFlatCategories(includeInactive = false) {
  const where = includeInactive ? {} : { isActive: true };
  return prisma.category.findMany({
    where,
    select: categorySelect,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    select: {
      ...categorySelect,
      parent: { select: { id: true, name: true, slug: true } },
      children: {
        where: { isActive: true },
        select: categorySelect,
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
    },
  });
}

export async function getCategoryById(id: string) {
  return prisma.category.findUnique({
    where: { id },
    select: {
      ...categorySelect,
      parent: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function createCategory(input: CreateCategoryInput) {
  const slug = input.slug ?? generateSlug(input.name);

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) throw new Error(`Slug "${slug}" is already in use`);

  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) throw new Error("Parent category not found");
  }

  return prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      image: input.image || null,
      imageAlt: input.imageAlt || null,
      parentId: input.parentId ?? null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
      seoTitle: input.seoTitle,
      metaDescription: input.metaDescription,
      canonicalUrl: input.canonicalUrl || null,
    },
    select: categorySelect,
  });
}

export async function updateCategory(id: string, input: UpdateCategoryInput) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new Error("Category not found");

  if (input.slug && input.slug !== category.slug) {
    const existing = await prisma.category.findUnique({ where: { slug: input.slug } });
    if (existing) throw new Error(`Slug "${input.slug}" is already in use`);
  }

  if (input.parentId) {
    if (input.parentId === id) throw new Error("Category cannot be its own parent");
    const parent = await prisma.category.findUnique({ where: { id: input.parentId } });
    if (!parent) throw new Error("Parent category not found");
    const isCircular = await checkCircularRef(id, input.parentId);
    if (isCircular) throw new Error("Circular parent reference detected");
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.slug !== undefined && { slug: input.slug }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.image !== undefined && { image: input.image || null }),
      ...(input.imageAlt !== undefined && { imageAlt: input.imageAlt || null }),
      ...("parentId" in input && { parentId: input.parentId ?? null }),
      ...(input.sortOrder !== undefined && { sortOrder: input.sortOrder }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
      ...(input.seoTitle !== undefined && { seoTitle: input.seoTitle }),
      ...(input.metaDescription !== undefined && { metaDescription: input.metaDescription }),
      ...(input.canonicalUrl !== undefined && { canonicalUrl: input.canonicalUrl || null }),
    },
    select: categorySelect,
  });
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, _count: { select: { products: true } } },
  });
  if (!category) throw new Error("Category not found");
  if (category._count.products > 0) {
    throw new Error(
      `Cannot delete: ${category._count.products} product(s) still assigned to this category`
    );
  }

  const childCount = await prisma.category.count({ where: { parentId: id } });
  if (childCount > 0) {
    throw new Error(`Cannot delete: ${childCount} subcategory/ies exist under this category`);
  }

  return prisma.category.delete({ where: { id } });
}

async function checkCircularRef(categoryId: string, newParentId: string): Promise<boolean> {
  let currentId: string | null = newParentId;
  const visited = new Set<string>();
  while (currentId) {
    if (currentId === categoryId) return true;
    if (visited.has(currentId)) break;
    visited.add(currentId);
    const node: { parentId: string | null } | null = await prisma.category.findUnique({
      where: { id: currentId },
      select: { parentId: true },
    });
    currentId = node?.parentId ?? null;
  }
  return false;
}

type FlatCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  imageAlt: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count: { products: number };
};

function buildTree(flat: FlatCategory[], parentId: string | null = null): CategoryWithChildren[] {
  return flat
    .filter((c) => c.parentId === parentId)
    .map((c) => ({ ...c, children: buildTree(flat, c.id) }));
}
