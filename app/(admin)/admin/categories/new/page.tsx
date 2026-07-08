import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { getFlatCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import CategoryForm from "@/components/categories/CategoryForm";

export const metadata: Metadata = { title: "New Category" };

export default async function NewCategoryPage() {
  await requireAdminOrRedirect();
  const all = await getFlatCategories(true);
  const parents = all.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  return (
    <Container className="py-8 max-w-3xl">
      <PageHeader
        title="New Category"
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Categories", href: "/admin/categories" },
              { label: "New" },
            ]}
            showHome={false}
          />
        }
      />
      <CategoryForm parents={parents} />
    </Container>
  );
}
