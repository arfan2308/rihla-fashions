import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { reorderBanners } from "@/services/banner.service";
import { reorderBannerSchema } from "@/schemas/banner.schema";

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body: unknown = await req.json();
    const parsed = reorderBannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }
    await reorderBanners(parsed.data.items);
    return NextResponse.json({ success: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed";
    const status = msg === "Unauthorized" || msg === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
