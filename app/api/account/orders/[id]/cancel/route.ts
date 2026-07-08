import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { cancelOrder } from "@/services/order.service";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await cancelOrder(session.userId, id);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error) {
      const code = (err as NodeJS.ErrnoException & { code?: string }).code;
      if (code === "NOT_FOUND") return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      if (code === "FORBIDDEN") return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
      if (code === "INVALID_STATUS" || code === "TOO_LATE")
        return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    console.error("POST /api/account/orders/[id]/cancel:", err);
    return NextResponse.json({ success: false, error: "Failed to cancel order" }, { status: 500 });
  }
}
