import { NextResponse } from "next/server";
import { getBestSellers } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getBestSellers();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch best sellers" }, { status: 500 });
  }
}
