import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { updateItemQty, removeItem } from "@/services/cart.service";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { itemId } = await params;

  let body: { quantity?: number };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  if (body.quantity == null || typeof body.quantity !== "number") {
    return NextResponse.json({ error: "quantity is required" }, { status: 400 });
  }

  try {
    const item = await updateItemQty(session.userId, itemId, body.quantity);
    return NextResponse.json({ success: true, data: item });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    if (err.code === "VALIDATION") return NextResponse.json({ error: err.message }, { status: 422 });
    console.error("PATCH /api/cart/[itemId]:", error);
    return NextResponse.json({ error: "Failed to update quantity" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { itemId } = await params;

  try {
    await removeItem(session.userId, itemId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    console.error("DELETE /api/cart/[itemId]:", error);
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
