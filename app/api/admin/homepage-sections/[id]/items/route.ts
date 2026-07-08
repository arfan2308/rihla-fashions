import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { addCategoryToSection } from "@/services/homepage-sections.service";

type Params = { params: Promise<{ id: string }> };

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

export async function POST(req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { id } = await params;
  try {
    const body = await req.json() as { categoryId?: string; displayOrder?: number };
    if (!body.categoryId) return NextResponse.json({ success: false, error: "categoryId is required" }, { status: 400 });
    const item = await addCategoryToSection(id, body.categoryId, body.displayOrder);
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to add category";
    if (msg.includes("Unique constraint")) return NextResponse.json({ success: false, error: "Category already in this section" }, { status: 409 });
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
