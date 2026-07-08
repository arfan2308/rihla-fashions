import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { removeFromWishlist } from "@/services/wishlist.service";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productId } = await params;

  try {
    await removeFromWishlist(session.userId, productId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    console.error("DELETE /api/wishlist/[productId]:", error);
    return NextResponse.json({ error: "Failed to remove from wishlist" }, { status: 500 });
  }
}
