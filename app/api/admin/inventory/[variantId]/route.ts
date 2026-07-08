import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";
import { adjustStock } from "@/services/inventory.service";

export const dynamic = "force-dynamic";

const AdjustSchema = z.object({
  quantity: z.number().int().min(0, "Quantity must be non-negative"),
  reason: z.string().min(1, "Reason is required").max(500),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ variantId: string }> }
) {
  const s = await getSession();
  if (!s || !["ADMIN", "MANAGER"].includes(s.roleName))
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { variantId } = await params;

  try {
    const body = await req.json() as unknown;
    const parsed = AdjustSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );

    const result = await adjustStock(variantId, {
      quantity: parsed.data.quantity,
      reason: parsed.data.reason,
      adminId: s.userId,
      adminEmail: s.email,
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("PATCH /api/admin/inventory/[variantId]:", error);
    const msg = error instanceof Error ? error.message : "Stock adjustment failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
