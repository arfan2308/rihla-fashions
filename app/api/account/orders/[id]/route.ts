import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getOrderDetail } from "@/services/order.service";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const order = await getOrderDetail(session.userId, id);
    return NextResponse.json({ success: true, data: order });
  } catch (err) {
    if (err instanceof Error) {
      const code = (err as NodeJS.ErrnoException & { code?: string }).code;
      if (code === "NOT_FOUND") return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      if (code === "FORBIDDEN") return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/account/orders/[id]:", err);
    return NextResponse.json({ success: false, error: "Failed to fetch order" }, { status: 500 });
  }
}
