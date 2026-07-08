import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getOrderHistory } from "@/services/order.service";
import type { OrderStatus } from "@prisma/client";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Number(searchParams.get("limit") ?? 10));
  const status = searchParams.get("status") as OrderStatus | null;

  try {
    const result = await getOrderHistory(session.userId, page, limit, status ?? undefined);
    return NextResponse.json({ success: true, data: result });
  } catch (err) {
    console.error("GET /api/account/orders:", err);
    return NextResponse.json({ success: false, error: "Failed to fetch orders" }, { status: 500 });
  }
}
