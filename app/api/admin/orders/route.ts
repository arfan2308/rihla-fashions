import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminOrders } from "@/services/order.service";
import type { OrderStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Number(searchParams.get("limit") ?? 20));
  const status = searchParams.get("status") as OrderStatus | null;
  const search = searchParams.get("search") ?? undefined;
  const dateFrom = searchParams.get("dateFrom") ? new Date(searchParams.get("dateFrom")!) : undefined;
  const dateTo = searchParams.get("dateTo") ? new Date(searchParams.get("dateTo")!) : undefined;

  try {
    const result = await getAdminOrders({ status: status ?? undefined, search, dateFrom, dateTo, page, limit });
    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error("GET /api/admin/orders:", err);
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 });
  }
}
