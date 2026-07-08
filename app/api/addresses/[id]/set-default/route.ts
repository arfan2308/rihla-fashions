import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { setDefault } from "@/services/address.service";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const address = await setDefault(session.userId, id);
    return NextResponse.json({ success: true, data: address });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    console.error("PATCH /api/addresses/[id]/set-default:", error);
    return NextResponse.json({ error: "Failed to set default address" }, { status: 500 });
  }
}
