import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { listCmsPages, createCmsPage } from "@/services/cms.service";
import { cmsPageSchema } from "@/schemas/cms.schema";

export async function GET() {
  try { await requireAdmin(); } catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
  const pages = await listCmsPages();
  return NextResponse.json({ success: true, data: pages });
}

export async function POST(req: Request) {
  try { await requireAdmin(); } catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
  const body = await req.json() as unknown;
  const parsed = cmsPageSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid input", issues: parsed.error.flatten() }, { status: 422 });
  try {
    const page = await createCmsPage(parsed.data);
    return NextResponse.json({ success: true, data: page }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && (err as NodeJS.ErrnoException & { code?: string }).code === "SLUG_CONFLICT")
      return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    console.error("POST /api/admin/cms:", err);
    return NextResponse.json({ success: false, error: "Failed to create page" }, { status: 500 });
  }
}
