import { NextResponse } from "next/server";
import { getAllCategories } from "@/services/category.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tree = await getAllCategories(false);
    return NextResponse.json({ success: true, data: tree });
  } catch (error) {
    console.error("GET /api/categories:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch categories" }, { status: 500 });
  }
}
