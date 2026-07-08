import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getCart, addItem, clearCart } from "@/services/cart.service";

function serializeCart(cart: NonNullable<Awaited<ReturnType<typeof getCart>>>) {
  return {
    ...cart,
    items: cart.items.map((item) => ({
      ...item,
      product: {
        ...item.product,
        price: Number(item.product.price),
        salePrice: item.product.salePrice != null ? Number(item.product.salePrice) : null,
      },
      variant: {
        ...item.variant,
        price: item.variant.price != null ? Number(item.variant.price) : null,
        salePrice: item.variant.salePrice != null ? Number(item.variant.salePrice) : null,
      },
    })),
  };
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cart = await getCart(session.userId);
  if (!cart) return NextResponse.json({ success: true, data: { id: null, items: [] } });

  return NextResponse.json({ success: true, data: serializeCart(cart) });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { productId?: string; variantId?: string; quantity?: number };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  if (!body.productId || !body.variantId) {
    return NextResponse.json({ error: "productId and variantId are required" }, { status: 400 });
  }

  try {
    const item = await addItem(session.userId, {
      productId: body.productId,
      variantId: body.variantId,
      quantity: body.quantity,
    });
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    if (err.code === "VALIDATION") return NextResponse.json({ error: err.message }, { status: 422 });
    console.error("POST /api/cart:", error);
    return NextResponse.json({ error: "Failed to add item" }, { status: 500 });
  }
}

export async function DELETE() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await clearCart(session.userId);
  return NextResponse.json({ success: true });
}
