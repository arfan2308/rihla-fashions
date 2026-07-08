import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { updateSectionItem, removeCategoryFromSection } from "@/services/homepage-sections.service";

type Params = { params: Promise<{ id: string; itemId: string }> };

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

export async function PATCH(req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { itemId } = await params;
  try {
    const body = await req.json() as { displayOrder?: number; isActive?: boolean };
    const updated = await updateSectionItem(itemId, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (e: unknown) {
    return NextResponse.json({ success: false, error: e instanceof Error ? e.message : "Failed to update item" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { itemId } = await params;
  try {
    await removeCategoryFromSection(itemId);
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    return NextResponse.json({ success: false, error: e instanceof Error ? e.message : "Failed to remove item" }, { status: 500 });
  }
}
