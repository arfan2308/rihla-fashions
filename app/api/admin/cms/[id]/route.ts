import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { updateCmsPage } from "@/services/cms.service";
import { cmsPageUpdateSchema } from "@/schemas/cms.schema";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAdmin(); } catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
  const { id } = await params;
  const body = await req.json() as unknown;
  const parsed = cmsPageUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ success: false, error: "Invalid input", issues: parsed.error.flatten() }, { status: 422 });
  try {
    const page = await updateCmsPage(id, parsed.data);
    return NextResponse.json({ success: true, data: page });
  } catch (err) {
    if (err instanceof Error) {
      const code = (err as NodeJS.ErrnoException & { code?: string }).code;
      if (code === "NOT_FOUND") return NextResponse.json({ success: false, error: "Page not found" }, { status: 404 });
      if (code === "SLUG_CONFLICT") return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    console.error("PATCH /api/admin/cms/[id]:", err);
    return NextResponse.json({ success: false, error: "Failed to update page" }, { status: 500 });
  }
}
