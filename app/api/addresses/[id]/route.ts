import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { updateAddress, deleteAddress } from "@/services/address.service";
import { updateAddressSchema } from "@/schemas/address.schema";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const parsed = updateAddressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  try {
    const address = await updateAddress(session.userId, id, parsed.data);
    return NextResponse.json({ success: true, data: address });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    console.error("PATCH /api/addresses/[id]:", error);
    return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    await deleteAddress(session.userId, id);
    return NextResponse.json({ success: true });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === "NOT_FOUND") return NextResponse.json({ error: err.message }, { status: 404 });
    console.error("DELETE /api/addresses/[id]:", error);
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}
