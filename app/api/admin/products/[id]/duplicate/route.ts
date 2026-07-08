import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { duplicateProduct } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const s = await getSession();
  if (!s || !["ADMIN", "MANAGER"].includes(s.roleName))
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const product = await duplicateProduct(id);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Duplicate failed";
    if (msg === "Product not found") return NextResponse.json({ success: false, error: msg }, { status: 404 });
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
