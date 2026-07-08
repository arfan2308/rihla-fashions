import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { moveToCart } from "@/services/wishlist.service";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productId } = await params;

  let variantId: string | undefined;
  try {
    const body = await req.json().catch(() => ({}));
    variantId = typeof body.variantId === "string" ? body.variantId : undefined;
  } catch {
    // body is optional
  }

  try {
    const result = await moveToCart(session.userId, productId, variantId);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    if (err.code === "OUT_OF_STOCK") {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("POST /api/wishlist/[productId]/move-to-cart:", error);
    return NextResponse.json({ error: "Failed to move item to cart" }, { status: 500 });
  }
}
