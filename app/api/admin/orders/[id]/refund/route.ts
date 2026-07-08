import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { triggerRefund } from "@/services/order.service";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  if (session.roleName !== "ADMIN")
    return NextResponse.json({ success: false, error: "Only ADMIN role can trigger refunds" }, { status: 403 });

  const { id } = await params;
  try {
    await triggerRefund(id, session.userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error) {
      const code = (err as NodeJS.ErrnoException & { code?: string }).code;
      if (code === "NOT_FOUND") return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      if (code === "INVALID_STATUS" || code === "NO_PAYMENT")
        return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    console.error("POST /api/admin/orders/[id]/refund:", err);
    return NextResponse.json({ success: false, error: "Refund failed" }, { status: 500 });
  }
}
