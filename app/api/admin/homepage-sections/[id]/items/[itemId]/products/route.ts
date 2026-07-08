import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  addProductToSectionItem,
  getCategoryProductsForPicker,
} from "@/services/homepage-sections.service";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string; itemId: string }> };

async function guard() {
  try { await requireAdmin(); return null; }
  catch { return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 }); }
}

// GET: return available products (from the item's category) for the picker
export async function GET(_req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { itemId } = await params;
  try {
    const item = await prisma.homepageCategoryItem.findUnique({
      where: { id: itemId },
      select: { categoryId: true },
    });
    if (!item) return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 });
    const products = await getCategoryProductsForPicker(item.categoryId);
    return NextResponse.json({ success: true, data: products });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: "Failed" }, { status: 500 });
  }
}

// POST: assign a product to this category block
export async function POST(req: Request, { params }: Params) {
  const err = await guard(); if (err) return err;
  const { itemId } = await params;
  try {
    const body = await req.json() as { productId?: string; displayOrder?: number };
    if (!body.productId) return NextResponse.json({ success: false, error: "productId required" }, { status: 400 });
    const item = await addProductToSectionItem(itemId, body.productId, body.displayOrder);
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed";
    if (msg.includes("Unique constraint")) return NextResponse.json({ success: false, error: "Product already in this block" }, { status: 409 });
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
