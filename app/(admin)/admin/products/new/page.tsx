import type { Metadata } from "next";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { getFlatCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import ProductForm from "@/components/products/ProductForm";

export const metadata: Metadata = { title: "New Product" };

export default async function NewProductPage() {
  await requireAdminOrRedirect();
  const cats = await getFlatCategories(false);
  const categories = cats.map((c) => ({ id: c.id, name: c.name }));

  return (
    <Container className="py-8 max-w-4xl">
      <PageHeader
        title="New Product"
        breadcrumb={
          <Breadcrumb
            items={[{ label: "Products", href: "/admin/products" }, { label: "New" }]}
            showHome={false}
          />
        }
      />
      <ProductForm categories={categories} />
    </Container>
  );
}
