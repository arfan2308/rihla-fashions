import { prisma } from "@/lib/prisma";
import type { BannerType } from "@prisma/client";
import type { BannerInput, UpdateBannerInput, ReorderBannerInput } from "@/schemas/banner.schema";

export async function getActiveBanners(type?: BannerType) {
  const now = new Date();
  return prisma.banner.findMany({
    where: {
      isActive: true,
      ...(type ? { type } : {}),
      AND: [
        { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
        { OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
      ],
    },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getAllBannersAdmin() {
  return prisma.banner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function getBannerById(id: string) {
  return prisma.banner.findUnique({ where: { id } });
}

function parseDate(val: string | null | undefined): Date | null {
  if (!val) return null;
  const d = new Date(val);
  return isNaN(d.getTime()) ? null : d;
}

export async function createBanner(data: BannerInput) {
  const maxOrder = await prisma.banner.aggregate({ _max: { sortOrder: true } });
  const nextOrder = (maxOrder._max.sortOrder ?? -1) + 1;
  return prisma.banner.create({
    data: {
      title: data.title ?? null,
      subtitle: data.subtitle ?? null,
      badge: data.badge ?? null,
      ctaText: data.ctaText ?? null,
      linkUrl: data.linkUrl || null,
      imageUrl: data.imageUrl,
      mobileImageUrl: data.mobileImageUrl || null,
      isActive: data.isActive ?? true,
      sortOrder: data.sortOrder ?? nextOrder,
      type: data.type ?? "HERO",
      startsAt: parseDate(data.startsAt as string | null | undefined),
      expiresAt: parseDate(data.expiresAt as string | null | undefined),
    },
  });
}

export async function updateBanner(id: string, data: UpdateBannerInput) {
  return prisma.banner.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title ?? null }),
      ...(data.subtitle !== undefined && { subtitle: data.subtitle ?? null }),
      ...(data.badge !== undefined && { badge: data.badge ?? null }),
      ...(data.ctaText !== undefined && { ctaText: data.ctaText ?? null }),
      ...(data.linkUrl !== undefined && { linkUrl: data.linkUrl || null }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.mobileImageUrl !== undefined && { mobileImageUrl: data.mobileImageUrl || null }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.startsAt !== undefined && { startsAt: parseDate(data.startsAt as string | null | undefined) }),
      ...(data.expiresAt !== undefined && { expiresAt: parseDate(data.expiresAt as string | null | undefined) }),
    },
  });
}

export async function deleteBanner(id: string) {
  return prisma.banner.delete({ where: { id } });
}

export async function reorderBanners(items: ReorderBannerInput["items"]) {
  await prisma.$transaction(
    items.map(({ id, sortOrder }) =>
      prisma.banner.update({ where: { id }, data: { sortOrder } })
    )
  );
}
