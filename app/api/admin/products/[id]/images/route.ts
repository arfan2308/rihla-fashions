import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { uploadProductImage, addProductImageRecord } from "@/services/image.service";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s || !["ADMIN", "MANAGER"].includes(s.roleName))
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, error: "File too large. Max 5 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadProductImage(buffer, file.type);
    const image = await addProductImageRecord(id, {
      url: uploaded.url,
      publicId: uploaded.publicId,
      alt: formData.get("alt") as string | undefined ?? "",
      width: uploaded.width,
      height: uploaded.height,
    });

    return NextResponse.json({ success: true, data: image }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products/[id]/images:", error);
    const msg = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
