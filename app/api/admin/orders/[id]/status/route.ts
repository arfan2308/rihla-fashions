import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { updateOrderStatus } from "@/services/order.service";
import type { OrderStatus } from "@prisma/client";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json() as { status?: string; trackingNumber?: string };

  if (!body.status) return NextResponse.json({ success: false, error: "status is required" }, { status: 400 });

  try {
    await updateOrderStatus(id, body.status as OrderStatus, body.trackingNumber, session.userId);
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Error) {
      const code = (err as NodeJS.ErrnoException & { code?: string }).code;
      if (code === "NOT_FOUND") return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      if (code === "INVALID_TRANSITION" || code === "TRACKING_REQUIRED")
        return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    console.error("PATCH /api/admin/orders/[id]/status:", err);
    return NextResponse.json({ success: false, error: "Failed to update status" }, { status: 500 });
  }
}
