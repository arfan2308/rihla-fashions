import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { listProductsAdmin, createProduct } from "@/services/product.service";
import { CreateProductSchema } from "@/schemas/product.schema";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = req.nextUrl;
    const result = await listProductsAdmin({
      search: searchParams.get("q") ?? undefined,
      status: (searchParams.get("status") as "DRAFT" | "ACTIVE" | "ARCHIVED" | "ALL") || "ALL",
      categoryId: searchParams.get("categoryId") ?? undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      limit: Math.min(Number(searchParams.get("limit") ?? 20), 100),
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    return NextResponse.json({ success: false, error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json() as unknown;
    const parsed = CreateProductSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ success: false, error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    const product = await createProduct(parsed.data);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    if (error instanceof Error && error.message.includes("already in use"))
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    console.error("POST /api/admin/products:", error);
    return NextResponse.json({ success: false, error: "Failed to create product" }, { status: 500 });
  }
}
