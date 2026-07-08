import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { listCoupons, createCoupon } from "@/services/coupon.service";
import { CreateCouponSchema } from "@/schemas/coupon.schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const coupons = await listCoupons();
    return NextResponse.json({ success: true, data: coupons });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    return NextResponse.json({ success: false, error: "Failed to fetch coupons" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json() as unknown;
    const parsed = CreateCouponSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ success: false, error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    const coupon = await createCoupon(parsed.data);
    return NextResponse.json({ success: true, data: coupon }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && ["Unauthorized", "Forbidden"].includes(error.message))
      return NextResponse.json({ success: false, error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    if (error instanceof Error && error.message.includes("already exists"))
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    console.error("POST /api/admin/coupons:", error);
    return NextResponse.json({ success: false, error: "Failed to create coupon" }, { status: 500 });
  }
}
