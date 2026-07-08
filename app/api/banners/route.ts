import { NextResponse } from "next/server";
import { getActiveBanners } from "@/services/banner.service";
import type { BannerType } from "@prisma/client";

export const revalidate = 300;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type") as BannerType | null;

  try {
    const VALID: BannerType[] = ["HERO", "PROMO", "CATEGORY"];
    const banners = await getActiveBanners(
      type && VALID.includes(type) ? type : undefined
    );
    return NextResponse.json({ success: true, data: banners });
  } catch (error) {
    console.error("GET /api/banners:", error);
    return NextResponse.json({ success: false, data: [] });
  }
}
