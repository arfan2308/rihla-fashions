import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  getAdminHomepageSections,
  createHomepageSection,
} from "@/services/homepage-sections.service";

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

export async function GET() {
  const err = await guard(); if (err) return err;
  try {
    const sections = await getAdminHomepageSections();
    return NextResponse.json({ success: true, data: sections });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: "Failed to load sections" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const err = await guard(); if (err) return err;
  try {
    const body = await req.json() as { title?: string; slug?: string; displayOrder?: number; isActive?: boolean };
    if (!body.title?.trim()) return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    const section = await createHomepageSection({ ...body, title: body.title! });
    return NextResponse.json({ success: true, data: section }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to create section";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
