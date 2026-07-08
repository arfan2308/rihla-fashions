import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { getCategoryById, getFlatCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import CategoryForm from "@/components/categories/CategoryForm";

export const metadata: Metadata = { title: "Edit Category" };

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminOrRedirect();
  const { id } = await params;
  const [category, all] = await Promise.all([
    getCategoryById(id),
    getFlatCategories(true),
  ]);

  if (!category) notFound();

  const parents = all
    .filter((c) => c.id !== id)
    .map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  return (
    <Container className="py-8 max-w-3xl">
      <PageHeader
        title={`Edit: ${category.name}`}
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Categories", href: "/admin/categories" },
              { label: "Edit" },
            ]}
            showHome={false}
          />
        }
      />
      <CategoryForm
        categoryId={id}
        parents={parents}
        initialValues={{
          name: category.name,
          slug: category.slug,
          description: category.description ?? "",
          image: category.image ?? "",
          imageAlt: category.imageAlt ?? "",
          parentId: category.parentId ?? "",
          sortOrder: String(category.sortOrder),
          isActive: category.isActive,
          seoTitle: category.seoTitle ?? "",
          metaDescription: category.metaDescription ?? "",
          canonicalUrl: category.canonicalUrl ?? "",
        }}
      />
    </Container>
  );
}
