import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { updateHomepageSection, deleteHomepageSection } from "@/services/homepage-sections.service";

type Params = { params: Promise<{ id: string }> };

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

export async function PATCH(req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { id } = await params;
  try {
    const body = await req.json() as { title?: string; slug?: string; displayOrder?: number; isActive?: boolean };
    const updated = await updateHomepageSection(id, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to update section";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { id } = await params;
  try {
    await deleteHomepageSection(id);
    return NextResponse.json({ success: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to delete section";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
