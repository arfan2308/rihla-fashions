import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { getProductById } from "@/services/product.service";
import { getFlatCategories } from "@/services/category.service";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import ProductForm from "@/components/products/ProductForm";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminOrRedirect();
  const { id } = await params;
  const [product, cats] = await Promise.all([getProductById(id), getFlatCategories(false)]);
  if (!product) notFound();

  const categories = cats.map((c) => ({ id: c.id, name: c.name }));

  function toNum(v: { toNumber: () => number } | number | null | undefined) {
    if (v == null) return null;
    return typeof v === "number" ? v : v.toNumber();
  }

  const initialVariants = product.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    attributes: v.attributes as Record<string, string>,
    price: toNum(v.price),
    salePrice: toNum(v.salePrice),
    stockQuantity: v.stockQuantity,
    lowStockThreshold: v.lowStockThreshold,
    isActive: v.isActive,
  }));

  return (
    <Container className="py-8 max-w-4xl">
      <PageHeader
        title={`Edit: ${product.name}`}
        breadcrumb={
          <Breadcrumb
            items={[{ label: "Products", href: "/admin/products" }, { label: "Edit" }]}
            showHome={false}
          />
        }
      />
      <ProductForm
        productId={id}
        categories={categories}
        initialVariants={initialVariants}
        initialImages={product.images}
        initialValues={{
          name: product.name,
          slug: product.slug,
          description: product.description ?? "",
          categoryId: product.categoryId,
          price: String(toNum(product.price) ?? ""),
          salePrice: String(toNum(product.salePrice) ?? ""),
          status: product.status,
          isFeatured: product.isFeatured,
          isNewArrival: product.isNewArrival,
          isBestSeller: product.isBestSeller,
          tags: product.tags.join(", "),
          seoTitle: product.seoTitle ?? "",
          metaDescription: product.metaDescription ?? "",
          canonicalUrl: product.canonicalUrl ?? "",
        }}
      />
    </Container>
  );
}
