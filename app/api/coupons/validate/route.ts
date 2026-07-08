import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { ValidateCouponSchema } from "@/schemas/coupon.schema";
import { validateCoupon } from "@/services/coupon.service";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const parsed = ValidateCouponSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 422 });
  }

  const result = await validateCoupon(parsed.data.code, session.userId, parsed.data.subtotal);

  if (!result.valid) {
    return NextResponse.json({ success: false, error: result.error }, { status: 422 });
  }

  return NextResponse.json({ success: true, data: result });
}
