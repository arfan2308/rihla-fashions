import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listAddresses, createAddress } from "@/services/address.service";
import { addressSchema } from "@/schemas/address.schema";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const addresses = await listAddresses(session.userId);
  return NextResponse.json({ success: true, data: addresses });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }

  const parsed = addressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  try {
    const address = await createAddress(session.userId, parsed.data);
    return NextResponse.json({ success: true, data: address }, { status: 201 });
  } catch (error) {
    console.error("POST /api/addresses:", error);
    return NextResponse.json({ error: "Failed to create address" }, { status: 500 });
  }
}
