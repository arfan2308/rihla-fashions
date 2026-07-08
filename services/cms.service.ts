import { prisma } from "@/lib/prisma";
import { sanitizeCmsHtml } from "@/lib/sanitize";
import type { CmsPageInput } from "@/schemas/cms.schema";

export async function getCmsPageBySlug(slug: string) {
  const page = await prisma.cmsPage.findUnique({ where: { slug } });
  if (!page) return null;
  return { ...page, content: sanitizeCmsHtml(page.content) };
}

export async function listCmsPages() {
  return prisma.cmsPage.findMany({
    select: { id: true, title: true, slug: true, isPublished: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function createCmsPage(input: CmsPageInput) {
  const exists = await prisma.cmsPage.findUnique({ where: { slug: input.slug } });
  if (exists) throw Object.assign(new Error(`Slug "${input.slug}" is already in use`), { code: "SLUG_CONFLICT" });
  const clean = sanitizeCmsHtml(input.content);
  return prisma.cmsPage.create({
    data: { ...input, content: clean, canonicalUrl: input.canonicalUrl || null },
  });
}

export async function updateCmsPage(id: string, input: Partial<CmsPageInput>) {
  const page = await prisma.cmsPage.findUnique({ where: { id } });
  if (!page) throw Object.assign(new Error("CMS page not found"), { code: "NOT_FOUND" });

  if (input.slug && input.slug !== page.slug) {
    const conflict = await prisma.cmsPage.findUnique({ where: { slug: input.slug } });
    if (conflict) throw Object.assign(new Error(`Slug "${input.slug}" is already in use`), { code: "SLUG_CONFLICT" });
  }

  const data: Partial<CmsPageInput> = { ...input };
  if (input.content) data.content = sanitizeCmsHtml(input.content);
  if ("canonicalUrl" in input) (data as Record<string, unknown>).canonicalUrl = input.canonicalUrl || null;

  return prisma.cmsPage.update({ where: { id }, data });
}

export async function createContactSubmission(data: {
  name: string; email: string; phone?: string; subject?: string; message: string;
}) {
  return prisma.contactSubmission.create({ data });
}

export async function listContactSubmissions(unreadOnly = false) {
  return prisma.contactSubmission.findMany({
    where: unreadOnly ? { isRead: false } : {},
    orderBy: { createdAt: "desc" },
  });
}

export async function markContactSubmissionRead(id: string) {
  return prisma.contactSubmission.update({ where: { id }, data: { isRead: true } });
}
