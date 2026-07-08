import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { uploadProductImage } from "@/services/image.service";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: "File too large. Max 5 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadProductImage(buffer, file.type, "ethniqo/categories");

    return NextResponse.json(
      { success: true, data: { url: uploaded.url, publicId: uploaded.publicId } },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed";
    const status = msg === "Unauthorized" || msg === "Forbidden" ? 401 : 500;
    return NextResponse.json({ success: false, error: msg }, { status });
  }
}
