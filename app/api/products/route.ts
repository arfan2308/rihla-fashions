import { NextResponse, type NextRequest } from "next/server";
import { listProducts } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const result = await listProducts({
      categorySlug: searchParams.get("category") ?? undefined,
      search: searchParams.get("q") ?? undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      sortBy: (searchParams.get("sort") as "price_asc" | "price_desc" | "newest" | "name") || "newest",
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: searchParams.get("limit") ? Math.min(Number(searchParams.get("limit")), 48) : 24,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("GET /api/products:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch products" }, { status: 500 });
  }
}
