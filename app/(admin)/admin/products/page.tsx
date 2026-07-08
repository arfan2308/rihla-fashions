import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin-redirect";
import { listProductsAdmin } from "@/services/product.service";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import AdminProductTable, { type ProductVariantRow } from "@/components/products/AdminProductTable";
import { Plus } from "lucide-react";

export const metadata: Metadata = { title: "Products" };

function n(v: unknown): number { return typeof v === "number" ? v : Number(v ?? 0); }
function nNull(v: unknown): number | null { return v == null ? null : n(v); }

export default async function AdminProductsPage() {
  await requireAdminOrRedirect();
  const { data } = await listProductsAdmin({ limit: 200 });

  const rows: ProductVariantRow[] = data.flatMap((p): ProductVariantRow[] => {
    const base = {
      productId: p.id,
      productName: p.name,
      productSlug: p.slug,
      productStatus: p.status as "DRAFT" | "ACTIVE" | "ARCHIVED",
      productCategory: p.category?.name ?? "—",
      productPrice: n(p.price),
      productSalePrice: nNull(p.salePrice),
      createdAt: p.createdAt,
      imageUrl: p.images[0]?.url ?? null,
    };

    if (!p.variants || p.variants.length === 0) {
      return [{
        ...base,
        rowId: p.id,
        isFirstVariant: true,
        variantId: null,
        variantSku: "—",
        variantAttributes: {},
        variantStock: 0,
        variantReserved: 0,
        variantThreshold: 5,
        variantPrice: null,
        variantActive: false,
      }];
    }

    return p.variants.map((v, idx) => ({
      ...base,
      rowId: v.id,
      isFirstVariant: idx === 0,
      variantId: v.id,
      variantSku: v.sku,
      variantAttributes: v.attributes as Record<string, string>,
      variantStock: v.stockQuantity,
      variantReserved: v.reservedQuantity,
      variantThreshold: v.lowStockThreshold,
      variantPrice: nNull(v.price),
      variantActive: v.isActive,
    }));
  });

  return (
    <Container className="py-8">
      <PageHeader
        title="Products"
        description="Manage your product catalogue, variants, and inventory."
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus className="mr-2 h-4 w-4" />New Product
            </Link>
          </Button>
        }
      />
      <AdminProductTable rows={rows} />
    </Container>
  );
}
