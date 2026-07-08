import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { getAllBannersAdmin, createBanner } from "@/services/banner.service";
import { bannerSchema } from "@/schemas/banner.schema";

export async function GET() {
  try {
    await requireAdmin();
    const banners = await getAllBannersAdmin();
    return NextResponse.json({ success: true, data: banners });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    const status = msg === "Unauthorized" || msg === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body: unknown = await req.json();
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }
    const banner = await createBanner(parsed.data);
    return NextResponse.json({ success: true, data: banner }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    const status = msg === "Unauthorized" || msg === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
