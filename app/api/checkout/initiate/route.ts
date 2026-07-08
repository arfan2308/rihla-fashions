import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { initiateCheckout } from "@/services/checkout.service";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  addressId: z.string().min(1),
  couponCode: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  console.log('[api/checkout/initiate] START');
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  console.log('[api/checkout/initiate] IP:', ip);
  
  const rl = rateLimit(`checkout:${ip}`, 10, 60_000);
  console.log('[api/checkout/initiate] Rate limit check:', rl);
  
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    console.log('[api/checkout/initiate] Getting session...');
    const session = await requireSession();
    console.log('[api/checkout/initiate] Session obtained:', session.userId);
    
    console.log('[api/checkout/initiate] Parsing body...');
    const body: unknown = await request.json();
    console.log('[api/checkout/initiate] Body parsed:', body);
    
    const { addressId, couponCode } = schema.parse(body);
    console.log('[api/checkout/initiate] Schema validated, addressId:', addressId);

    console.log('[api/checkout/initiate] Calling initiateCheckout...');
    const result = await initiateCheckout(session.userId, addressId, couponCode);
    console.log('[api/checkout/initiate] initiateCheckout succeeded');

    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error('[api/checkout/initiate] ERROR:', err);
    console.error('[api/checkout/initiate] ERROR STACK:', err instanceof Error ? err.stack : 'No stack trace');
    console.error('[api/checkout/initiate] ERROR DETAILS:', JSON.stringify(err, null, 2));
    
    if (err instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: err.issues[0].message }, { status: 400 });
    }
    const e = err as { code?: string; message?: string };
    const statusMap: Record<string, number> = {
      EMPTY_CART: 400,
      INVALID_COUPON: 400,
      VARIANT_UNAVAILABLE: 409,
      INSUFFICIENT_STOCK: 409,
    };
    const status = e.code ? (statusMap[e.code] ?? 500) : 500;
    if (e.message === "Unauthorized") return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ success: false, error: e.message ?? "Failed to initiate checkout" }, { status });
  }
}
