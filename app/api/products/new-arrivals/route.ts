import { NextResponse } from "next/server";
import { getNewArrivals } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getNewArrivals();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to fetch new arrivals" }, { status: 500 });
  }
}
