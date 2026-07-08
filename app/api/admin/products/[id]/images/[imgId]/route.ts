import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { deleteProductImageRecord } from "@/services/image.service";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; imgId: string }> }
) {
  const s = await getSession();
  if (!s || !["ADMIN", "MANAGER"].includes(s.roleName))
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { imgId } = await params;
  try {
    await deleteProductImageRecord(imgId);
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Delete failed";
    if (msg === "Image not found") return NextResponse.json({ success: false, error: msg }, { status: 404 });
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
