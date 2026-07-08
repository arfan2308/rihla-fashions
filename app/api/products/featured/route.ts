import { NextResponse } from "next/server";
import { getFeaturedProducts } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getFeaturedProducts();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch featured products" }, { status: 500 });
  }
}
