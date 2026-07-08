import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { updateCoupon, deactivateCoupon } from "@/services/coupon.service";
import { UpdateCouponSchema } from "@/schemas/coupon.schema";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json() as unknown;
    const parsed = UpdateCouponSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ success: false, error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    const coupon = await updateCoupon(id, parsed.data);
    return NextResponse.json({ success: true, data: coupon });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    if (error instanceof Error && error.message === "Coupon not found")
      return NextResponse.json({ success: false, error: error.message }, { status: 404 });
    if (error instanceof Error && error.message.includes("already in use"))
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    console.error("PATCH /api/admin/coupons/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to update coupon" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await deactivateCoupon(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    if (error instanceof Error && error.message === "Coupon not found")
      return NextResponse.json({ success: false, error: error.message }, { status: 404 });
    console.error("DELETE /api/admin/coupons/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to deactivate coupon" }, { status: 500 });
  }
}
