import { NextResponse } from "next/server";
import { getRelatedProducts } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const data = await getRelatedProducts(slug);
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch related products" }, { status: 500 });
  }
}
