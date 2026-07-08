import { NextResponse } from "next/server";
import { getCmsPageBySlug } from "@/services/cms.service";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getCmsPageBySlug(slug);
  if (!page || !page.isPublished) return NextResponse.json({ success: false, error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: page });
}
