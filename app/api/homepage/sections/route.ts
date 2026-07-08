import { NextResponse } from "next/server";
import { getPublicHomepageSections } from "@/services/homepage-sections.service";

export const revalidate = 300;

export async function GET() {
  try {
    const sections = await getPublicHomepageSections();
    return NextResponse.json({ success: true, data: sections });
  } catch (err) {
    console.error("GET /api/homepage/sections:", err);
    return NextResponse.json({ success: false, error: "Failed to load sections" }, { status: 500 });
  }
}
