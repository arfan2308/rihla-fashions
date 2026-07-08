import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { verifyAndConfirmCheckout } from "@/services/checkout.service";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  const rl = rateLimit(`checkout-verify:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const session = await requireSession();
    const body: unknown = await request.json();
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = schema.parse(body);

    const result = await verifyAndConfirmCheckout(razorpayOrderId, razorpayPaymentId, razorpaySignature, session.userId);

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.issues[0].message }, { status: 400 });
    }
    const e = err as { code?: string; message?: string };
    if (e.message === "Unauthorized") return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    if (e.code === "INVALID_SIGNATURE") return NextResponse.json({ success: false, error: e.message }, { status: 400 });
    if (e.code === "SESSION_NOT_FOUND") return NextResponse.json({ success: false, error: e.message }, { status: 404 });
    if (e.code === "FORBIDDEN") return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    return NextResponse.json({ success: false, error: e.message ?? "Payment verification failed" }, { status: 500 });
  }
}
