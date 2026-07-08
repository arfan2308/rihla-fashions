import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listInventory } from "@/services/inventory.service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !["ADMIN", "MANAGER"].includes(s.roleName))
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const lowStockOnly = url.searchParams.get("lowStockOnly") === "true";
  const productId = url.searchParams.get("productId") ?? undefined;
  const limit = parseInt(url.searchParams.get("limit") ?? "100");
  const offset = parseInt(url.searchParams.get("offset") ?? "0");

  try {
    const result = await listInventory({ lowStockOnly, productId, limit, offset });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("GET /api/admin/inventory:", error);
    const msg = error instanceof Error ? error.message : "Failed to fetch inventory";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
