import { NextResponse } from "next/server";
import { searchProducts, ALLOWED_SORT, type SearchSort } from "@/services/search.service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? undefined;
  const categorySlug = url.searchParams.get("category") ?? undefined;
  const minPriceRaw = url.searchParams.get("minPrice");
  const maxPriceRaw = url.searchParams.get("maxPrice");
  const minPrice = minPriceRaw ? parseFloat(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? parseFloat(maxPriceRaw) : undefined;
  const sortRaw = url.searchParams.get("sort") ?? "newest";
  const sort: SearchSort = ALLOWED_SORT.includes(sortRaw as SearchSort)
    ? (sortRaw as SearchSort)
    : "newest";
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1") || 1);
  const isNewArrival = url.searchParams.get("new") === "true" ? true : undefined;
  const isBestSeller = url.searchParams.get("bestseller") === "true" ? true : undefined;

  try {
    const result = await searchProducts({ q, categorySlug, minPrice, maxPrice, sort, page, limit: 24, isNewArrival, isBestSeller });

    const data = result.data.map((p) => ({
      ...p,
      price: Number(p.price),
      salePrice: p.salePrice != null ? Number(p.salePrice) : null,
      variants: p.variants?.map((v) => ({
        ...v,
        price: v.price != null ? Number(v.price) : null,
        salePrice: v.salePrice != null ? Number(v.salePrice) : null,
      })),
    }));

    return NextResponse.json({
      success: true,
      data,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    });
  } catch (error) {
    console.error("GET /api/search:", error);
    const msg = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json(
      { success: false, error: msg, data: [], total: 0, page: 1, limit: 24, totalPages: 0 },
      { status: 500 }
    );
  }
}
