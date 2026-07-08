import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { exportOrdersCsv } from "@/services/order.service";

export async function GET(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const dateFrom = searchParams.get("dateFrom") ? new Date(searchParams.get("dateFrom")!) : undefined;
  const dateTo = searchParams.get("dateTo") ? new Date(searchParams.get("dateTo")!) : undefined;

  try {
    const csv = await exportOrdersCsv(dateFrom, dateTo);
    const filename = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/orders/export:", err);
    return NextResponse.json({ success: false, error: "Export failed" }, { status: 500 });
  }
}
