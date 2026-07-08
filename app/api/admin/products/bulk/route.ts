import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { bulkUpdateStatus } from "@/services/product.service";
import { BulkStatusSchema } from "@/schemas/product.schema";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json() as unknown;
    const parsed = BulkStatusSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ success: false, error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    const result = await bulkUpdateStatus(parsed.data.ids, parsed.data.status);
    return NextResponse.json({ success: true, data: { count: result.count } });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    return NextResponse.json({ success: false, error: "Failed to bulk update" }, { status: 500 });
  }
}
