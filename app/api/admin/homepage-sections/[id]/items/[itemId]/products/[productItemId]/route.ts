import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { removeProductFromSectionItem, updateSectionProduct } from "@/services/homepage-sections.service";

type Params = { params: Promise<{ id: string; itemId: string; productItemId: string }> };

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

export async function PATCH(req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { productItemId } = await params;
  try {
    const body = await req.json() as { displayOrder?: number };
    if (body.displayOrder === undefined) return NextResponse.json({ success: false, error: "displayOrder required" }, { status: 400 });
    const updated = await updateSectionProduct(productItemId, body.displayOrder);
    return NextResponse.json({ success: true, data: updated });
  } catch (e: unknown) {
    return NextResponse.json({ success: false, error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { productItemId } = await params;
  try {
    await removeProductFromSectionItem(productItemId);
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    return NextResponse.json({ success: false, error: e instanceof Error ? e.message : "Failed" }, { status: 500 });
  }
}
