import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getProductById, updateProduct, deleteProduct } from "@/services/product.service";
import { UpdateProductSchema } from "@/schemas/product.schema";

export const dynamic = "force-dynamic";

async function auth(adminOnly = false) {
  const s = await getSession();
  if (!s) return null;
  if (adminOnly && s.roleName !== "ADMIN") return null;
  if (!["ADMIN", "MANAGER"].includes(s.roleName)) return null;
  return s;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await auth()) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: product });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await auth()) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json() as unknown;
  const parsed = UpdateProductSchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ success: false, error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  try {
    const product = await updateProduct(id, parsed.data);
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "Product not found") return NextResponse.json({ success: false, error: msg }, { status: 404 });
    if (msg.includes("already in use")) return NextResponse.json({ success: false, error: msg }, { status: 409 });
    return NextResponse.json({ success: false, error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await auth(true)) return NextResponse.json({ success: false, error: "Forbidden — ADMIN only" }, { status: 403 });
  const { id } = await params;
  try {
    const result = await deleteProduct(id);
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "Product not found") return NextResponse.json({ success: false, error: msg }, { status: 404 });
    return NextResponse.json({ success: false, error: "Failed to delete product" }, { status: 500 });
  }
}
