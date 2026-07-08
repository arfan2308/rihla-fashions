import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { mergeGuestCart, type MergeItemInput } from "@/services/cart.service";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { items?: MergeItemInput[] };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  if (!Array.isArray(body.items)) {
    return NextResponse.json({ error: "items array is required" }, { status: 400 });
  }

  const validItems = body.items.filter(
    (i) => typeof i.productId === "string" && typeof i.variantId === "string" && typeof i.quantity === "number"
  );

  try {
    const cart = await mergeGuestCart(session.userId, validItems);
    const count = cart?.items.length ?? 0;
    return NextResponse.json({ success: true, merged: validItems.length, cartItemCount: count });
  } catch (error) {
    console.error("POST /api/cart/merge:", error);
    return NextResponse.json({ error: "Failed to merge cart" }, { status: 500 });
  }
}
