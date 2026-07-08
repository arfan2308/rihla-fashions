import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getWishlist, addToWishlist } from "@/services/wishlist.service";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await getWishlist(session.userId);
    const serialized = items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        price: Number(item.product.price),
        salePrice: item.product.salePrice != null ? Number(item.product.salePrice) : null,
        variants: item.product.variants.map((v) => ({
          ...v,
          price: v.price != null ? Number(v.price) : null,
          salePrice: v.salePrice != null ? Number(v.salePrice) : null,
        })),
      },
    }));
    return NextResponse.json({ success: true, data: serialized, count: serialized.length });
  } catch (error) {
    console.error("GET /api/wishlist:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { productId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.productId || typeof body.productId !== "string") {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  try {
    const item = await addToWishlist(session.userId, body.productId);
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "CONFLICT") {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err.code === "NOT_FOUND") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("POST /api/wishlist:", error);
    return NextResponse.json({ error: "Failed to add to wishlist" }, { status: 500 });
  }
}
